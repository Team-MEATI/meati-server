import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Recipe } from './recipe.entity';
import { RecipeStep } from './recipe-step.entity';
import { MeatCutService } from '../meat-cut/meat-cut.service';
import { Bookmark } from '../bookmark/bookmark.entity';

@Injectable()
export class RecipeService {
  constructor(
    @InjectRepository(Recipe)
    private recipeRepository: Repository<Recipe>,
    @InjectRepository(RecipeStep)
    private stepRepository: Repository<RecipeStep>,
    private meatCutService: MeatCutService,
    @InjectRepository(Bookmark)
    private bookmarkRepository: Repository<Bookmark>,
  ) {}

  // #8 레시피 상세
  async findOne(id: number) {
    const recipe = await this.recipeRepository.findOneBy({ id });
    if (!recipe) throw new NotFoundException('레시피를 찾을 수 없습니다');
    return recipe;
  }

  // #9 조리 가이드 (단계 순서대로)
  async findSteps(recipeId: number) {
    await this.findOne(recipeId); // 없는 레시피면 404
    return this.stepRepository.find({
      where: { recipeId },
      order: { stepOrder: 'ASC' },
    });
  }

  // #8 레시피 상세 (북마크 여부 포함)
  async findDetail(id: number, userId?: number) {
    const recipe = await this.findOne(id);
    const bookmarked = userId
      ? await this.bookmarkRepository.existsBy({ userId, recipeId: id })
      : false;
    return { ...recipe, bookmarked };
  }

  // #45 부위별 레시피 목록
  async findByMeatCut(meatCutId: number) {
    await this.meatCutService.findOne(meatCutId);
    return this.recipeRepository.find({
      where: { meatCutId },
      select: {
        id: true,
        title: true,
        imageUrl: true,
        cookingTime: true,
        difficulty: true,
      },
    });
  }
}
