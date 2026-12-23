import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { MeatCut } from './meat-cut.entity';
import { Doneness } from './doneness.enum';
import { CookingTool } from './cooking-tool.enum';

// 2cm 두께 기준 한 면 굽는 시간(초). 대략값
const BASE_SECONDS_PER_SIDE: Record<CookingTool, Record<Doneness, number>> = {
  [CookingTool.PAN]: {
    [Doneness.RARE]: 120,
    [Doneness.MEDIUM_RARE]: 180,
    [Doneness.MEDIUM]: 240,
    [Doneness.WELL_DONE]: 330,
  },
  [CookingTool.OVEN]: {
    [Doneness.RARE]: 240,
    [Doneness.MEDIUM_RARE]: 300,
    [Doneness.MEDIUM]: 360,
    [Doneness.WELL_DONE]: 480,
  },
  [CookingTool.AIR_FRYER]: {
    [Doneness.RARE]: 150,
    [Doneness.MEDIUM_RARE]: 210,
    [Doneness.MEDIUM]: 270,
    [Doneness.WELL_DONE]: 360,
  },
};

// 예열 온도(°C). 팬은 온도 설정이 없어서 null
const TEMPERATURE_C: Record<CookingTool, number | null> = {
  [CookingTool.PAN]: null,
  [CookingTool.OVEN]: 220,
  [CookingTool.AIR_FRYER]: 200,
};

@Injectable()
export class MeatCutService {
  constructor(
    @InjectRepository(MeatCut)
    private meatCutRepository: Repository<MeatCut>,
  ) {}

  async findOne(id: number) {
    const cut = await this.meatCutRepository.findOneBy({ id });
    if (!cut) throw new NotFoundException('부위를 찾을 수 없습니다');
    return cut;
  }

  search(keyword?: string) {
    if (!keyword) return this.meatCutRepository.find();
    return this.meatCutRepository.find({
      where: [
        { nameEn: Like(`%${keyword}%`) },
        { nameKr: Like(`%${keyword}%`) },
      ],
    });
  }

  // 굽기 타이머 가이드
  async getTimerGuide(
    id: number,
    thickness: number,
    doneness: Doneness,
    tool: CookingTool = CookingTool.PAN,
  ) {
    const cut = await this.findOne(id);
    if (!cut.timerSupported) {
      throw new BadRequestException('스테이크 타이머를 지원하지 않는 부위입니다');
    }
    if (thickness < 1 || thickness > 6) {
      throw new BadRequestException('두께는 1~6cm 사이로 입력해주세요');
    }

    const perSide = Math.round(BASE_SECONDS_PER_SIDE[tool][doneness] * (thickness / 2));
    const rest = Math.max(180, perSide);

    return {
      meatCutId: id,
      thickness,
      doneness,
      tool,
      temperatureC: TEMPERATURE_C[tool],
      steps: [
        { phase: 'first_side', label: '첫 면 굽기', durationSec: perSide },
        { phase: 'flip', label: '뒤집어서 반대 면 굽기', durationSec: perSide },
        { phase: 'rest', label: '꺼내서 레스팅', durationSec: rest },
      ],
      totalSec: perSide * 2 + rest,
    };
  }
}
