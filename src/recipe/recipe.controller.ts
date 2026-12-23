import { Controller, Get, Param, ParseEnumPipe, ParseIntPipe, Query, Req, UseGuards } from '@nestjs/common';
import { RecipeService } from './recipe.service';
import { Difficulty, RecipeSort } from './difficulty.enum';
import { CookingTool } from '../meat-cut/cooking-tool.enum';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';
import type { OptionalAuthRequest } from '../auth/optional-jwt-auth.guard';

@Controller()
export class RecipeController {
  constructor(private readonly recipeService: RecipeService) {}

  // 전체 레시피 목록
  @Get('recipes')
  findAll(
    @Query('search') search?: string,
    @Query('meatCutId', new ParseIntPipe({ optional: true })) meatCutId?: number,
    @Query('difficulty', new ParseEnumPipe(Difficulty, { optional: true })) difficulty?: Difficulty,
    @Query('sort', new ParseEnumPipe(RecipeSort, { optional: true })) sort?: RecipeSort,
  ) {
    return this.recipeService.findAll({ search, meatCutId, difficulty, sort });
  }

  // 레시피 상세 (로그인 선택)
  @UseGuards(OptionalJwtAuthGuard)
  @Get('recipes/:id')
  findOne(@Param('id', ParseIntPipe) id: number, @Req() req: OptionalAuthRequest) {
    return this.recipeService.findDetail(id, req.user?.sub);
  }

  // 조리 가이드
  @Get('recipes/:id/steps')
  findSteps(
    @Param('id', ParseIntPipe) id: number,
    @Query('tool', new ParseEnumPipe(CookingTool, { optional: true })) tool?: CookingTool,
  ) {
    return this.recipeService.findSteps(id, tool);
  }

  // 부위별 레시피 목록
  @Get('meat-cuts/:id/recipes')
  findByMeatCut(@Param('id', ParseIntPipe) id: number) {
    return this.recipeService.findByMeatCut(id);
  }
}
