import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Like, Repository } from 'typeorm';
import { Recipe } from './recipe.entity';
import { RecipeStep } from './recipe-step.entity';
import { Bookmark } from '../bookmark/bookmark.entity';
import { MeatCutService } from '../meat-cut/meat-cut.service';
import { Difficulty, RecipeSort } from './difficulty.enum';

@Injectable()
export class RecipeService {
  constructor(
    @InjectRepository(Recipe)
    private recipeRepository: Repository<Recipe>,
    @InjectRepository(RecipeStep)
    private stepRepository: Repository<RecipeStep>,
    @InjectRepository(Bookmark)
    private bookmarkRepository: Repository<Bookmark>,
    private meatCutService: MeatCutService,
  ) {}

  // 전체 레시피 목록 (검색·필터·정렬)
  findAll(options: {
    search?: string;
    meatCutId?: number;
    difficulty?: Difficulty;
    sort?: RecipeSort;
  }) {
    const where: FindOptionsWhere<Recipe> = {};
    if (options.search) where.title = Like(`%${options.search}%`);
    if (options.meatCutId) where.meatCutId = options.meatCutId;
    if (options.difficulty) where.difficulty = options.difficulty;

    return this.recipeRepository.find({
      where,
      select: {
        id: true,
        title: true,
        imageUrl: true,
        cookingTime: true,
        difficulty: true,
        meatCutId: true,
      },
      order: options.sort === RecipeSort.TIME ? { cookingTime: 'ASC' } : { id: 'DESC' },
    });
  }

  // 레시피 하나 (다른 기능에서도 씀)
  async findOne(id: number) {
    const recipe = await this.recipeRepository.findOneBy({ id });
    if (!recipe) throw new NotFoundException('레시피를 찾을 수 없습니다');
    return recipe;
  }

  // 레시피 상세 (북마크 여부 포함)
  async findDetail(id: number, userId?: number) {
    const recipe = await this.findOne(id);
    const bookmarked = userId
      ? await this.bookmarkRepository.existsBy({ userId, recipeId: id })
      : false;
    return { ...recipe, bookmarked };
  }

  // 조리 가이드 (단계 순서대로)
  async findSteps(recipeId: number) {
    await this.findOne(recipeId);
    return this.stepRepository.find({
      where: { recipeId },
      order: { stepOrder: 'ASC' },
    });
  }

  // 부위별 레시피 목록
  async findByMeatCut(meatCutId: number) {
    await this.meatCutService.findOne(meatCutId); // 없는 부위면 404
    return this.recipeRepository.find({
      where: { meatCutId },
      select: { id: true, title: true, imageUrl: true, cookingTime: true, difficulty: true },
    });
  }
}
