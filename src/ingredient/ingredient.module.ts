import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserIngredient } from './user-ingredient.entity';
import { Recipe } from '../recipe/recipe.entity';
import { IngredientController } from './ingredient.controller';
import { IngredientService } from './ingredient.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [TypeOrmModule.forFeature([UserIngredient, Recipe]), AuthModule],
  controllers: [IngredientController],
  providers: [IngredientService],
})
export class IngredientModule {}
