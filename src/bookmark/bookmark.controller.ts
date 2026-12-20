import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { BookmarkService } from './bookmark.service';
import { CreateBookmarkDto } from './create-bookmark.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('bookmarks')
export class BookmarkController {
  constructor(private readonly bookmarkService: BookmarkService) {}

  @Post()
  add(@Req() req: AuthRequest, @Body() dto: CreateBookmarkDto) {
    return this.bookmarkService.add(req.user.sub, dto.recipeId);
  }

  @Delete(':recipeId')
  @HttpCode(204)
  remove(@Req() req: AuthRequest, @Param('recipeId', ParseIntPipe) recipeId: number) {
    return this.bookmarkService.remove(req.user.sub, recipeId);
  }

  @Get()
  findMine(@Req() req: AuthRequest) {
    return this.bookmarkService.findMine(req.user.sub);
  }
}