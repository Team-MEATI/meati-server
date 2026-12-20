import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { MeatCut } from './meat-cut.entity';
import { Doneness } from './doneness.enum';

// 2cm 두께 기준 한 면 굽는 시간(초)
const BASE_SECONDS_PER_SIDE: Record<Doneness, number> = {
  [Doneness.RARE]: 120,
  [Doneness.MEDIUM_RARE]: 180,
  [Doneness.MEDIUM]: 240,
  [Doneness.WELL_DONE]: 330,
}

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

    // #16 굽기 타이머 가이드
  async getTimerGuide(id: number, thickness: number, doneness: Doneness) {
    await this.findOne(id); // 없는 부위면 404
    if (thickness < 1 || thickness > 6) {
      throw new BadRequestException('두께는 1~6cm 사이로 입력해주세요');
    }

    const perSide = Math.round(BASE_SECONDS_PER_SIDE[doneness] * (thickness / 2));
    const rest = Math.max(180, perSide);

    return {
      meatCutId: id,
      thickness,
      doneness,
      steps: [
        { phase: 'first_side', label: '첫 면 굽기', durationSec: perSide },
        { phase: 'flip', label: '뒤집어서 반대 면 굽기', durationSec: perSide },
        { phase: 'rest', label: '불에서 내려 레스팅', durationSec: rest },
      ],
      totalSec: perSide * 2 + rest,
    };
  }

}