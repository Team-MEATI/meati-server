import { Controller, Get, Param, ParseEnumPipe, ParseFloatPipe, ParseIntPipe, Query, Req, UseGuards } from '@nestjs/common';
import { PairingService } from './pairing.service';
import { PairingCategory } from './pairing.entity';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';
import type { OptionalAuthRequest } from '../auth/optional-jwt-auth.guard';

@Controller('pairings')
export class PairingController {
  constructor(private readonly pairingService: PairingService) {}

  // 페어링 목록 (종류·부위·가격대 필터)
  @Get()
  findAll(
    @Query('category', new ParseEnumPipe(PairingCategory, { optional: true })) category?: PairingCategory,
    @Query('meatCutId', new ParseIntPipe({ optional: true })) meatCutId?: number,
    @Query('minPrice', new ParseFloatPipe({ optional: true })) minPrice?: number,
    @Query('maxPrice', new ParseFloatPipe({ optional: true })) maxPrice?: number,
  ) {
    return this.pairingService.findAll({ category, meatCutId, minPrice, maxPrice });
  }

  // 페어링 상세. 로그인했으면 bookmarked도 알려줌
  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number, @Req() req: OptionalAuthRequest) {
    return this.pairingService.findDetail(id, req.user?.sub);
  }
}
