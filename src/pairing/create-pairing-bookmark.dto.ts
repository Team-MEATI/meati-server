import { IsInt } from 'class-validator';

export class CreatePairingBookmarkDto {
  @IsInt()
  pairingId!: number;
}
