import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { PostService } from './post.service';
import { CommentService } from './comment.service';
import { PostCategory, PostSort } from './post.entity';
import { CommentDto, CreatePostDto, UpdatePostDto } from './post.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import type { AuthRequest } from '../auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';
import type { OptionalAuthRequest } from '../auth/optional-jwt-auth.guard';

@Controller('posts')
export class PostController {
  constructor(
    private readonly postService: PostService,
    private readonly commentService: CommentService,
  ) {}

  // 글 목록
  @UseGuards(OptionalJwtAuthGuard)
  @Get()
  findAll(
    @Req() req: OptionalAuthRequest,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('search') search?: string,
    @Query('category', new ParseEnumPipe(PostCategory, { optional: true })) category?: PostCategory,
    @Query('recipeId', new ParseIntPipe({ optional: true })) recipeId?: number,
    @Query('meatCutId', new ParseIntPipe({ optional: true })) meatCutId?: number,
    @Query('sort', new ParseEnumPipe(PostSort, { optional: true })) sort?: PostSort,
  ) {
    return this.postService.findAll(
      { page, limit, search, category, recipeId, meatCutId, sort },
      req.user?.sub,
    );
  }

  // 글 상세
  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id')
  findOne(@Req() req: OptionalAuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.postService.findDetail(id, req.user?.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Req() req: AuthRequest, @Body() dto: CreatePostDto) {
    return this.postService.create(req.user.sub, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Req() req: AuthRequest, @Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePostDto) {
    return this.postService.update(req.user.sub, id, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  @HttpCode(204)
  remove(@Req() req: AuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.postService.remove(req.user.sub, id);
  }

  // 좋아요 / 취소
  @UseGuards(JwtAuthGuard)
  @Post(':id/like')
  @HttpCode(200)
  like(@Req() req: AuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.postService.like(req.user.sub, id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id/like')
  unlike(@Req() req: AuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.postService.unlike(req.user.sub, id);
  }

  // 댓글 목록 / 쓰기
  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id/comments')
  findComments(@Req() req: OptionalAuthRequest, @Param('id', ParseIntPipe) id: number) {
    return this.commentService.findByPost(id, req.user?.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/comments')
  addComment(@Req() req: AuthRequest, @Param('id', ParseIntPipe) id: number, @Body() dto: CommentDto) {
    return this.commentService.create(req.user.sub, id, dto.content);
  }
}
