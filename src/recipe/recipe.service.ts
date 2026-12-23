import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, IsNull, Like, Repository } from 'typeorm';
import { Recipe } from './recipe.entity';
import { RecipeStep } from './recipe-step.entity';
import { Bookmark } from '../bookmark/bookmark.entity';
import { MeatCutService } from '../meat-cut/meat-cut.service';
import { CookingTool } from '../meat-cut/cooking-tool.enum';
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

  // 레시피 상세 (북마크 여부, 도구별 조리 시간 포함)
  async findDetail(id: number, userId?: number) {
    const recipe = await this.findOne(id);
    const bookmarked = userId
      ? await this.bookmarkRepository.existsBy({ userId, recipeId: id })
      : false;
    const { toolTimes, ...rest } = recipe;
    return { ...rest, bookmarked, availableTools: this.toToolList(toolTimes) };
  }

  // 조리 가이드 (공통 단계 + 선택한 도구 전용 단계)
  async findSteps(recipeId: number, tool?: CookingTool) {
    const recipe = await this.findOne(recipeId);
    const tools = this.toToolList(recipe.toolTimes).map((t) => t.tool);

    let selected: CookingTool | undefined;
    if (tools.length > 0) {
      selected = tool ?? tools[0]; // 안 고르면 첫 번째 도구
      if (!tools.includes(selected)) {
        throw new BadRequestException('이 레시피에서 지원하지 않는 조리도구입니다');
      }
    }

    const where: FindOptionsWhere<RecipeStep>[] = [{ recipeId, tool: IsNull() }];
    if (selected) where.push({ recipeId, tool: selected });

    const steps = await this.stepRepository.find({ where, order: { stepOrder: 'ASC' } });
    // 도구마다 단계 수가 달라서 1번부터 다시 번호를 매김
    return steps.map((step, i) => ({ ...step, stepOrder: i + 1 }));
  }

  // 부위별 레시피 목록
  async findByMeatCut(meatCutId: number) {
    await this.meatCutService.findOne(meatCutId); // 없는 부위면 404
    return this.recipeRepository.find({
      where: { meatCutId },
      select: { id: true, title: true, imageUrl: true, cookingTime: true, difficulty: true },
    });
  }

  // { pan: 15, oven: 35 } → [{ tool: 'pan', cookingTime: 15 }, ...]
  private toToolList(toolTimes: Recipe['toolTimes']) {
    const list: { tool: CookingTool; cookingTime: number }[] = [];
    for (const tool of Object.values(CookingTool)) {
      const cookingTime = toolTimes?.[tool];
      if (cookingTime !== undefined) list.push({ tool, cookingTime });
    }
    return list;
  }
}
