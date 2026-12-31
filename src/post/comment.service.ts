import { ForbiddenException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './comment.entity';
import { PostService } from './post.service';

@Injectable()
export class CommentService {
  constructor(
    @InjectRepository(Comment)
    private commentRepository: Repository<Comment>,
    private postService: PostService,
  ) {}

  // 글에 달린 댓글 (오래된 순)
  async findByPost(postId: number, viewerId?: number) {
    await this.postService.ensureExists(postId);
    const comments = await this.commentRepository
      .createQueryBuilder('comment')
      .leftJoin('comment.user', 'author')
      .addSelect(['author.id', 'author.nickname'])
      .where('comment.postId = :postId', { postId })
      .orderBy('comment.id', 'ASC')
      .getMany();
    return comments.map(({ user, userId, ...comment }) => ({
      ...comment,
      author: user,
      isMine: userId === viewerId,
    }));
  }

  // 내가 쓴 댓글 (최신순, 어느 글에 썼는지 포함)
  findMine(userId: number) {
    return this.commentRepository.find({
      where: { userId },
      relations: { post: true },
      select: { id: true, postId: true, content: true, createdAt: true, post: { id: true, title: true } },
      order: { id: 'DESC' },
    });
  }

  async create(userId: number, postId: number, content: string) {
    await this.postService.ensureExists(postId);
    try {
      const { id } = await this.commentRepository.save({ userId, postId, content });
      return { id, postId, content };
    } catch (e: any) {
      if (e.code === 'ER_NO_REFERENCED_ROW_2') {
        throw new UnauthorizedException('존재하지 않는 사용자입니다. 다시 로그인해주세요');
      }
      throw e;
    }
  }

  async update(userId: number, id: number, content: string) {
    const comment = await this.findOwned(userId, id);
    await this.commentRepository.update(id, { content });
    return { id, postId: comment.postId, content };
  }

  async remove(userId: number, id: number) {
    await this.findOwned(userId, id);
    await this.commentRepository.delete(id);
  }

  private async findOwned(userId: number, id: number) {
    const comment = await this.commentRepository.findOneBy({ id });
    if (!comment) throw new NotFoundException('댓글을 찾을 수 없습니다');
    if (comment.userId !== userId) throw new ForbiddenException('내가 쓴 댓글만 수정하거나 삭제할 수 있습니다');
    return comment;
  }
}
