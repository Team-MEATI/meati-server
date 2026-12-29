import { IsIn, IsInt, IsNumber, IsOptional, Max, Min, ValidateIf } from 'class-validator';

export class UpdateScanDto {
  @ValidateIf((dto: UpdateScanDto) => dto.meatCutId !== undefined)
  @IsInt()
  meatCutId?: number;

  @IsOptional()
  @IsIn(['Grass Fed', 'Grain Fed'])
  feeding?: string | null;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(100000)
  weightG?: number | null;

  @IsOptional()
  @IsNumber()
  @Min(0)
  priceAud?: number | null;

  @IsOptional()
  @IsNumber()
  @Min(0)
  pricePerKgAud?: number | null;
}
