import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserIngredient } from './user-ingredient.entity';
import { IngredientItemDto, UpdateIngredientDto } from './ingredient.dto';

@Injectable()
export class IngredientService {
  constructor(
    @InjectRepository(UserIngredient)
    private ingredientRepository: Repository<UserIngredient>,
  ) {}

  findMine(userId: number) {
    return this.ingredientRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async add(userId: number, items: IngredientItemDto[]) {
    const existing = await this.ingredientRepository.find({ where: { userId } });
    const seen = new Set(existing.map((i) => i.name));

    // 이미 냉장고에 있거나, 이번 요청 안에서 중복된 재료는 건너뜀
    const newOnes: UserIngredient[] = [];
    for (const item of items) {
      if (seen.has(item.name)) continue;
      seen.add(item.name);
      newOnes.push(this.ingredientRepository.create({ ...item, userId }));
    }

    try {
      await this.ingredientRepository.save(newOnes);
    } catch (e: any) {
      if (e.code === 'ER_NO_REFERENCED_ROW_2') {
        throw new UnauthorizedException('존재하지 않는 사용자입니다. 다시 로그인해주세요');
      }
      throw e;
    }
    return this.findMine(userId);
  }

  async update(userId: number, id: number, dto: UpdateIngredientDto) {
    const item = await this.ingredientRepository.findOneBy({ id, userId });
    if (!item) throw new NotFoundException('재료를 찾을 수 없습니다');
    Object.assign(item, dto);
    return this.ingredientRepository.save(item);
  }

  async remove(userId: number, id: number) {
    const result = await this.ingredientRepository.delete({ id, userId });
    if (!result.affected) throw new NotFoundException('재료를 찾을 수 없습니다');
  }
}
