import { ArrayNotEmpty, IsArray, IsEnum, IsIn, IsString } from 'class-validator';
import { Doneness } from '../meat-cut/doneness.enum';

export class UpdatePreferencesDto {
  @IsIn(['ko', 'ja', 'zh', 'en'])
  language!: string;

  @IsEnum(Doneness)
  preferredDoneness!: Doneness;

  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  preferredMarts!: string[];
}
