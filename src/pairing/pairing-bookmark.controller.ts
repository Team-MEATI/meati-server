import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { PairingService } from './pairing.service';
import { CreatePairingBookmarkDto } from './create-pairing-bookmark.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('pairing-bookmarks')
export class PairingBookmarkController {
  constructor(private readonly pairingService: PairingService) {}

  @Post()
  add(@Req() req: AuthRequest, @Body() dto: CreatePairingBookmarkDto) {
    return this.pairingService.addBookmark(req.user.sub, dto.pairingId);
  }

  @Delete(':pairingId')
  @HttpCode(204)
  remove(@Req() req: AuthRequest, @Param('pairingId', ParseIntPipe) pairingId: number) {
    return this.pairingService.removeBookmark(req.user.sub, pairingId);
  }

  @Get()
  findMine(@Req() req: AuthRequest) {
    return this.pairingService.findMyBookmarks(req.user.sub);
  }
}
