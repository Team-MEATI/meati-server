import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { MeatCut } from './meat-cut.entity';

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
}