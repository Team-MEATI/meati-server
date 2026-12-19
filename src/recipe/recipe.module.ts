import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Recipe } from './recipe.entity';
import { RecipeStep } from './recipe-step.entity';
import { RecipeController } from './recipe.controller';
import { RecipeService } from './recipe.service';
import { MeatCutModule } from '../meat-cut/meat-cut.module';

@Module({
  imports: [TypeOrmModule.forFeature([Recipe, RecipeStep]), MeatCutModule],
  controllers: [RecipeController],
  providers: [RecipeService],
})
export class RecipeModule {}