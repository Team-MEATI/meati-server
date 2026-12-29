import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserIngredient } from './user-ingredient.entity';
import { Recipe } from '../recipe/recipe.entity';
import { IngredientItemDto, UpdateIngredientDto } from './ingredient.dto';

@Injectable()
export class IngredientService {
  constructor(
    @InjectRepository(UserIngredient)
    private ingredientRepository: Repository<UserIngredient>,
    @InjectRepository(Recipe)
    private recipeRepository: Repository<Recipe>,
  ) {}

  // 내 냉장고 목록
  findMine(userId: number) {
    return this.ingredientRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  // 여러 재료 한 번에 추가 (이미 있는 건 건너뜀)
  async add(userId: number, items: IngredientItemDto[]) {
    const existing = await this.ingredientRepository.find({ where: { userId } });
    const seen = new Set(existing.map((i) => i.name));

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

  // 재료 수정 (본인 것만)
  async update(userId: number, id: number, dto: UpdateIngredientDto) {
    const item = await this.ingredientRepository.findOneBy({ id, userId });
    if (!item) throw new NotFoundException('재료를 찾을 수 없습니다');
    Object.assign(item, dto);
    await this.ingredientRepository.save(item);
    return this.ingredientRepository.findOneBy({ id, userId });
  }

  // 재료 삭제 (본인 것만)
  async remove(userId: number, id: number) {
    const result = await this.ingredientRepository.delete({ id, userId });
    if (!result.affected) throw new NotFoundException('재료를 찾을 수 없습니다');
  }

  // 내 냉장고 재료 기반 레시피 추천 (일치율 높은 순)
  async recommendRecipes(userId: number) {
    const mine = await this.ingredientRepository.find({ where: { userId } });
    if (mine.length === 0) return [];
    const myNames = mine.map((i) => i.name.trim());

    const recipes = await this.recipeRepository.find();
    return recipes
      .filter((recipe) => recipe.ingredients.length > 0)
      .map((recipe) => {
        const matched: string[] = [];
        const missing: string[] = [];
        for (const ing of recipe.ingredients) {
          const has = myNames.some((n) => ing.name.includes(n) || n.includes(ing.name));
          (has ? matched : missing).push(ing.name);
        }
        return {
          id: recipe.id,
          title: recipe.title,
          imageUrl: recipe.imageUrl,
          cookingTime: recipe.cookingTime,
          difficulty: recipe.difficulty,
          meatCutId: recipe.meatCutId,
          matchRate: Math.round((matched.length / recipe.ingredients.length) * 100),
          matchedIngredients: matched,
          missingIngredients: missing,
        };
      })
      .filter((r) => r.matchedIngredients.length > 0)
      .sort((a, b) => b.matchRate - a.matchRate);
  }
}
