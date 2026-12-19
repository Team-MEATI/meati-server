import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { RecipeService } from './recipe.service';

@Controller()
export class RecipeController {
  constructor(private readonly recipeService: RecipeService) {}

  @Get('recipes/:id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.recipeService.findOne(id);
  }

  @Get('recipes/:id/steps')
  findSteps(@Param('id', ParseIntPipe) id: number) {
    return this.recipeService.findSteps(id);
  }

  @Get('meat-cuts/:id/recipes')
  findByMeatCut(@Param('id', ParseIntPipe) id: number) {
    return this.recipeService.findByMeatCut(id);
  }
}
