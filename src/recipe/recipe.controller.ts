import { Controller, Get, Param, ParseIntPipe, Req, UseGuards } from '@nestjs/common';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';
import type { OptionalAuthRequest } from '../auth/optional-jwt-auth.guard';
import { RecipeService } from './recipe.service';

@Controller()
export class RecipeController {
  constructor(private readonly recipeService: RecipeService) {}

  @Get('recipes/:id/steps')
  findSteps(@Param('id', ParseIntPipe) id: number) {
    return this.recipeService.findSteps(id);
  }

  @Get('meat-cuts/:id/recipes')
  findByMeatCut(@Param('id', ParseIntPipe) id: number) {
    return this.recipeService.findByMeatCut(id);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get('recipes/:id')
  findOne(@Param('id', ParseIntPipe) id: number, @Req() req: OptionalAuthRequest) {
    return this.recipeService.findDetail(id, req.user?.sub);
  }
}
