import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MeatCut } from '../meat-cut/meat-cut.entity';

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
  ) {}

  async scan(image: Buffer) {
    const label = await this.recognize(image);
    const meatCut = label.cut_name_en
      ? await this.findMeatCut(label.cut_name_en)
      : null;

    return {
      success: meatCut !== null,
      // 라벨은 읽었지만 우리 DB에 없는 부위면 cut_not_supported
      reason: meatCut ? null : (label.reason ?? 'cut_not_supported'),
      label: {
        cutNameEn: label.cut_name_en,
        feeding: label.feeding,
        weightG: label.weight_g,
        priceAud: label.price_aud,
        pricePerKgAud: label.price_per_kg_aud,
      },
      meatCut,
    };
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