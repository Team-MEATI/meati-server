import { IsInt } from 'class-validator';

export class CreateBookmarkDto {
    @IsInt()
    recipeId: number;
}