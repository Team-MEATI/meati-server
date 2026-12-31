import { Controller, DefaultValuePipe, Get, ParseIntPipe, Query, Req, UseGuards } from '@nestjs/common';
import { PostService } from './post.service';
import { CommentService } from './comment.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Controller('users/me')
export class MyPostController {
  constructor(
    private readonly postService: PostService,
    private readonly commentService: CommentService,
  ) {}

  // 내가 쓴 글
  @Get('posts')
  findMyPosts(
    @Req() req: AuthRequest,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
  ) {
    return this.postService.findAll({ page, limit, authorId: req.user.sub }, req.user.sub);
  }

  // 내가 쓴 댓글
  @Get('comments')
  findMyComments(@Req() req: AuthRequest) {
    return this.commentService.findMine(req.user.sub);
  }
}
