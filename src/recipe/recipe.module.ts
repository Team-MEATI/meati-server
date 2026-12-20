import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Recipe } from './recipe.entity';
import { RecipeStep } from './recipe-step.entity';
import { RecipeController } from './recipe.controller';
import { RecipeService } from './recipe.service';
import { MeatCutModule } from '../meat-cut/meat-cut.module';
import { Bookmark } from '../bookmark/bookmark.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([Recipe, RecipeStep, Bookmark]), MeatCutModule, AuthModule],
  controllers: [RecipeController],
  providers: [RecipeService],
  exports: [RecipeService],
})
export class RecipeModule {}