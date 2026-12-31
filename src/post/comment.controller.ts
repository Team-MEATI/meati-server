import { Body, Controller, Delete, HttpCode, Param, ParseIntPipe, Patch, Req, UseGuards } from '@nestjs/common';
import { CommentService } from './comment.service';
import { CommentDto } from './post.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('comments')
export class CommentController {
  constructor(private readonly commentService: CommentService) {}

  @Patch(':id')
  update(@Req() req: AuthRequest, @Param('id', ParseIntPipe) id: number, @Body() dto: CommentDto) {
    return this.commentService.update(req.user.sub, id, dto.content);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Req() req: AuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.commentService.remove(req.user.sub, id);
  }
}
