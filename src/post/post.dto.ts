import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { PostCategory } from './post.entity';

export const MAX_POST_IMAGES = 5;

// 앞뒤 공백 제거. 공백만 있는 글은 빈 글로 처리됨
const Trim = () =>
  Transform(({ value }) => (typeof value === 'string' ? value.trim() : value));

export class CreatePostDto {
  @IsEnum(PostCategory)
  category!: PostCategory;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title!: string;

  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  content!: string;

  // POST /uploads로 받은 url들
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_POST_IMAGES)
  @ArrayUnique()
  @IsString({ each: true })
  imageUrls?: string[];

  @IsOptional()
  @IsInt()
  recipeId?: number | null;

  @IsOptional()
  @IsInt()
  meatCutId?: number | null;
}

// 바꿀 값만 보내면 됨. recipeId·meatCutId는 null을 보내면 연결 해제
export class UpdatePostDto {
  @ValidateIf((dto: UpdatePostDto) => dto.category !== undefined)
  @IsEnum(PostCategory)
  category?: PostCategory;

  @ValidateIf((dto: UpdatePostDto) => dto.title !== undefined)
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  title?: string;

  @ValidateIf((dto: UpdatePostDto) => dto.content !== undefined)
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(5000)
  content?: string;

  @ValidateIf((dto: UpdatePostDto) => dto.imageUrls !== undefined)
  @IsArray()
  @ArrayMaxSize(MAX_POST_IMAGES)
  @ArrayUnique()
  @IsString({ each: true })
  imageUrls?: string[];

  @IsOptional()
  @IsInt()
  recipeId?: number | null;

  @IsOptional()
  @IsInt()
  meatCutId?: number | null;
}

export class CommentDto {
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  content!: string;
}
