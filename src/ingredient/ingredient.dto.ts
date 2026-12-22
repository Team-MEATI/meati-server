import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, IsIn, IsNotEmpty, IsOptional, IsString, MaxLength, ValidateNested } from 'class-validator';

const STORAGE = ['fridge', 'freezer', 'room'];

export class IngredientItemDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  name!: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  quantity?: string;

  @IsOptional()
  @IsIn(STORAGE)
  storage?: string;
}

export class AddIngredientsDto {
  @IsArray()
  @ArrayNotEmpty()
  @ValidateNested({ each: true })
  @Type(() => IngredientItemDto)
  ingredients!: IngredientItemDto[];
}

export class UpdateIngredientDto {
  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @IsString()
  quantity?: string;

  @IsOptional()
  @IsIn(STORAGE)
  storage?: string;
}
