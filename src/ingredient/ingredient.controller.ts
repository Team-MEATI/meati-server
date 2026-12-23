import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { IngredientService } from './ingredient.service';
import { AddIngredientsDto, UpdateIngredientDto } from './ingredient.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('users/me/ingredients')
export class IngredientController {
  constructor(private readonly ingredientService: IngredientService) {}

  // 내 냉장고 목록
  @Get()
  findMine(@Req() req: AuthRequest) {
    return this.ingredientService.findMine(req.user.sub);
  }

  // 냉장고 재료 기반 레시피 추천
  @Get('recipes')
  recommendRecipes(@Req() req: AuthRequest) {
    return this.ingredientService.recommendRecipes(req.user.sub);
  }

  // 재료 여러 개 추가
  @Post()
  add(@Req() req: AuthRequest, @Body() dto: AddIngredientsDto) {
    return this.ingredientService.add(req.user.sub, dto.ingredients);
  }

  // 재료 수정
  @Patch(':id')
  update(@Req() req: AuthRequest, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdateIngredientDto) {
    return this.ingredientService.update(req.user.sub, id, dto);
  }

  // 재료 삭제
  @Delete(':id')
  @HttpCode(204)
  remove(@Req() req: AuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.ingredientService.remove(req.user.sub, id);
  }
}
