import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import { MeatCut } from '../meat-cut/meat-cut.entity';
import { UploadService } from '../upload/upload.service';
import { ScanRecord } from './scan-record.entity';
import { UpdateScanDto } from './update-scan.dto';

// 라벨 서버(FastAPI)가 돌려주는 값
interface LabelResult {
  success: boolean;
  reason: 'no_text' | 'no_cut_name' | null;
  cut_name_en: string | null;
  feeding: string | null;
  weight_g: number | null;
  price_aud: number | null;
  price_per_kg_aud: number | null;
}

// 라벨에 적힌 이름 → 우리 DB의 nameEn. 같은 부위인데 이름만 다른 경우
const CUT_ALIASES: Record<string, string> = {
  'rib eye': 'Scotch Fillet',
  ribeye: 'Scotch Fillet',
  tenderloin: 'Eye Fillet',
  porterhouse: 'Sirloin',
  'new york': 'Sirloin',
  mince: 'Beef Mince',
};

@Injectable()
export class ScanService {
  private readonly logger = new Logger(ScanService.name);

  constructor(
    private config: ConfigService,
    @InjectRepository(MeatCut)
    private meatCutRepository: Repository<MeatCut>,
    @InjectRepository(ScanRecord)
    private scanRepository: Repository<ScanRecord>,
    private uploadService: UploadService,
  ) {}

  async scan(userId: number, image: Buffer) {
    const label = await this.recognize(image);
    const meatCut = label.cut_name_en
      ? await this.findMeatCut(label.cut_name_en)
      : null;

    const read = {
      cutNameEn: label.cut_name_en,
      feeding: label.feeding,
      weightG: label.weight_g,
      priceAud: label.price_aud,
      pricePerKgAud: label.price_per_kg_aud,
    };
    // 사진 저장은 실패해도 스캔 결과는 보여줌
    const photo = await this.uploadService.upload(image, 'labels').catch(() => null);

    const scanId = await this.saveRecord({
      userId,
      meatCutId: meatCut?.id ?? null,
      ...read,
      imageUrl: photo?.url ?? null,
      imagePublicId: photo?.publicId ?? null,
    });

    return {
      scanId, // 값을 고치거나 직접 입력할 때 사용
      success: meatCut !== null,
      // 라벨은 읽었지만 우리 DB에 없는 부위면 cut_not_supported
      reason: meatCut ? null : (label.reason ?? 'cut_not_supported'),
      label: read,
      imageUrl: photo?.url ?? null,
      meatCut,
    };
  }

  // 내 스캔 기록. 부위를 못 읽고 직접 입력도 안 한 기록은 빼고 보여줌
  findMine(userId: number) {
    return this.scanRepository.find({
      where: [
        { userId, meatCutId: Not(IsNull()) },
        { userId, cutNameEn: Not(IsNull()) },
      ],
      relations: { meatCut: true },
      order: { createdAt: 'DESC', id: 'DESC' },
    });
  }

  // 스캔 기록 수정 (본인 것만)
  async update(userId: number, id: number, dto: UpdateScanDto) {
    const record = await this.scanRepository.findOne({
      where: { id, userId },
      relations: { meatCut: true },
    });
    if (!record) throw new NotFoundException('스캔 기록을 찾을 수 없습니다');

    if (dto.meatCutId !== undefined) {
      const meatCut = await this.meatCutRepository.findOneBy({ id: dto.meatCutId });
      if (!meatCut) throw new NotFoundException('부위를 찾을 수 없습니다');
      record.meatCut = meatCut;
    }
    // 안 보낸 값(undefined)은 빼고 보낸 값만 덮어쓰기
    const changes = Object.fromEntries(
      Object.entries(dto).filter(([, value]) => value !== undefined),
    );
    Object.assign(record, changes);
    return this.scanRepository.save(record);
  }

  // 스캔 기록 삭제 (본인 것만)
  async remove(userId: number, id: number) {
    const record = await this.scanRepository.findOne({
      where: { id, userId },
      select: { id: true, imagePublicId: true },
    });
    if (!record) throw new NotFoundException('스캔 기록을 찾을 수 없습니다');

    await this.scanRepository.delete({ id, userId });
    if (record.imagePublicId) await this.uploadService.remove(record.imagePublicId);
  }

  private async saveRecord(data: Partial<ScanRecord>) {
    try {
      const saved = await this.scanRepository.save(this.scanRepository.create(data));
      return saved.id;
    } catch (e: any) {
      if (e.code === 'ER_NO_REFERENCED_ROW_2') {
        throw new UnauthorizedException('존재하지 않는 사용자입니다. 다시 로그인해주세요');
      }
      throw e;
    }
  }

  private findMeatCut(cutName: string) {
    const nameEn = CUT_ALIASES[cutName.toLowerCase()] ?? cutName;
    return this.meatCutRepository.findOneBy({ nameEn });
  }

  // 라벨 서버에 사진을 보내고 결과 받기
  private async recognize(image: Buffer): Promise<LabelResult> {
    const form = new FormData();
    form.append('image', new Blob([new Uint8Array(image)]), 'label.jpg');

    let res: Response;
    try {
      res = await fetch(`${this.config.getOrThrow<string>('LABEL_URL')}/recognize`, {
        method: 'POST',
        headers: { 'x-internal-key': this.config.getOrThrow<string>('INTERNAL_KEY') },
        body: form,
        signal: AbortSignal.timeout(40_000),
      });
    } catch (error) {
      this.logger.error(`라벨 서버 연결 실패: ${String(error)}`);
      throw new BadGatewayException('라벨 인식 서버에 연결하지 못했습니다');
    }

    if (res.status === 400) throw new BadRequestException('사진 파일이 아닙니다');
    if (!res.ok) {
      this.logger.error(`라벨 서버 에러: ${res.status} ${await res.text()}`);
      throw new BadGatewayException('라벨을 인식하지 못했습니다. 잠시 후 다시 시도해주세요');
    }
    return (await res.json()) as LabelResult;
  }
}
