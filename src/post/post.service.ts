import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository, SelectQueryBuilder } from 'typeorm';
import { Recipe } from '../recipe/recipe.entity';
import { MeatCut } from '../meat-cut/meat-cut.entity';
import { UploadService } from '../upload/upload.service';
import { Post, PostCategory, PostSort } from './post.entity';
import { PostLike } from './post-like.entity';
import { CreatePostDto, UpdatePostDto } from './post.dto';

export interface PostFilter {
  search?: string;
  category?: PostCategory;
  recipeId?: number;
  meatCutId?: number;
  sort?: PostSort;
  authorId?: number;
  page: number;
  limit: number;
}

@Injectable()
export class PostService {
  constructor(
    @InjectRepository(Post)
    private postRepository: Repository<Post>,
    @InjectRepository(PostLike)
    private likeRepository: Repository<PostLike>,
    @InjectRepository(Recipe)
    private recipeRepository: Repository<Recipe>,
    @InjectRepository(MeatCut)
    private meatCutRepository: Repository<MeatCut>,
    private uploadService: UploadService,
  ) {}

  // 글 목록 (검색·필터·정렬·페이지)
  async findAll(filter: PostFilter, viewerId?: number) {
    const page = Math.max(1, filter.page);
    const limit = Math.min(50, Math.max(1, filter.limit));
    const query = this.baseQuery();

    if (filter.search?.trim()) {
      // %와 _를 글자 그대로 검색
      const keyword = `%${filter.search.trim().replace(/[\\%_]/g, '\\$&')}%`;
      query.andWhere('(post.title LIKE :keyword OR post.content LIKE :keyword)', { keyword });
    }
    if (filter.category) query.andWhere('post.category = :category', { category: filter.category });
    if (filter.recipeId !== undefined) query.andWhere('post.recipeId = :recipeId', { recipeId: filter.recipeId });
    if (filter.meatCutId !== undefined) query.andWhere('post.meatCutId = :meatCutId', { meatCutId: filter.meatCutId });
    if (filter.authorId !== undefined) query.andWhere('post.userId = :authorId', { authorId: filter.authorId });

    if (filter.sort === PostSort.POPULAR) {
      query
        .addSelect(
          (sub) => sub.select('COUNT(*)').from(PostLike, 'pl').where('pl.postId = post.id'),
          'like_total',
        )
        .orderBy('like_total', 'DESC')
        .addOrderBy('post.id', 'DESC');
    } else {
      query.orderBy('post.id', 'DESC');
    }

    const [posts, total] = await query
      .offset((page - 1) * limit)
      .limit(limit)
      .getManyAndCount();

    return {
      items: await this.withCounts(posts, viewerId),
      total,
      page,
      hasNext: page * limit < total,
    };
  }

  async findDetail(id: number, viewerId?: number) {
    const post = await this.baseQuery().where('post.id = :id', { id }).getOne();
    if (!post) throw new NotFoundException('게시글을 찾을 수 없습니다');
    const [detail] = await this.withCounts([post], viewerId);
    return detail;
  }

  async create(userId: number, dto: CreatePostDto) {
    const imageUrls = dto.imageUrls ?? [];
    this.checkImages(userId, imageUrls);
    await this.checkLinks(dto);

    try {
      const post = await this.postRepository.save({
        userId,
        category: dto.category,
        title: dto.title,
        content: dto.content,
        imageUrls,
        recipeId: dto.recipeId ?? null,
        meatCutId: dto.meatCutId ?? null,
      });
      return await this.findDetail(post.id, userId);
    } catch (e: any) {
      if (e.code === 'ER_NO_REFERENCED_ROW_2') {
        throw new UnauthorizedException('존재하지 않는 사용자입니다. 다시 로그인해주세요');
      }
      throw e;
    }
  }

  async update(userId: number, id: number, dto: UpdatePostDto) {
    const post = await this.findOwned(userId, id);
    if (dto.imageUrls) this.checkImages(userId, dto.imageUrls);
    await this.checkLinks(dto);

    // 안 보낸 값(undefined)은 빼고 보낸 값만 수정
    const changes = Object.fromEntries(
      Object.entries(dto).filter(([, value]) => value !== undefined),
    );
    if (Object.keys(changes).length === 0) return this.findDetail(id, userId);
    await this.postRepository.update(id, { ...changes, editedAt: new Date() });

    // 글에서 뺀 사진은 저장소에서도 삭제
    if (dto.imageUrls) {
      const kept = new Set(dto.imageUrls);
      await this.removeImages(userId, post.imageUrls.filter((url) => !kept.has(url)));
    }
    return this.findDetail(id, userId);
  }

  async remove(userId: number, id: number) {
    const post = await this.findOwned(userId, id);
    await this.postRepository.delete(id); // 댓글·좋아요도 같이 삭제됨
    await this.removeImages(userId, post.imageUrls);
  }

  // 좋아요. 여러 번 눌러도 한 번만 저장
  async like(userId: number, postId: number) {
    await this.ensureExists(postId);
    try {
      await this.likeRepository.insert({ userId, postId });
    } catch (e: any) {
      if (e.code === 'ER_NO_REFERENCED_ROW_2') {
        throw new UnauthorizedException('존재하지 않는 사용자입니다. 다시 로그인해주세요');
      }
      if (e.code !== 'ER_DUP_ENTRY') throw e;
    }
    return { liked: true, likeCount: await this.likeRepository.countBy({ postId }) };
  }

  async unlike(userId: number, postId: number) {
    await this.ensureExists(postId);
    await this.likeRepository.delete({ userId, postId });
    return { liked: false, likeCount: await this.likeRepository.countBy({ postId }) };
  }

  async ensureExists(id: number) {
    if (!(await this.postRepository.existsBy({ id }))) {
      throw new NotFoundException('게시글을 찾을 수 없습니다');
    }
  }

  // 작성자는 id와 닉네임만 가져옴 (이메일·비밀번호 노출 방지)
  private baseQuery(): SelectQueryBuilder<Post> {
    return this.postRepository
      .createQueryBuilder('post')
      .leftJoin('post.user', 'author')
      .addSelect(['author.id', 'author.nickname'])
      .leftJoin('post.recipe', 'recipe')
      .addSelect(['recipe.id', 'recipe.title', 'recipe.imageUrl'])
      .leftJoin('post.meatCut', 'meatCut')
      .addSelect(['meatCut.id', 'meatCut.nameEn', 'meatCut.nameKr']);
  }

  // 좋아요 수, 댓글 수, 내가 좋아요 했는지 붙이기
  private async withCounts(posts: Post[], viewerId?: number) {
    if (posts.length === 0) return [];
    const ids = posts.map((post) => post.id);

    const [likes, comments, mine] = await Promise.all([
      this.countByPost('post_like', ids),
      this.countByPost('comment', ids),
      viewerId ? this.likeRepository.findBy({ userId: viewerId, postId: In(ids) }) : [],
    ]);
    const likedIds = new Set(mine.map((like) => like.postId));

    return posts.map(({ user, userId, ...post }) => ({
      ...post,
      author: user,
      likeCount: likes.get(post.id) ?? 0,
      commentCount: comments.get(post.id) ?? 0,
      liked: likedIds.has(post.id),
      isMine: userId === viewerId,
    }));
  }

  private async countByPost(table: 'post_like' | 'comment', ids: number[]) {
    const rows = await this.postRepository.manager
      .createQueryBuilder()
      .select('t.postId', 'postId')
      .addSelect('COUNT(*)', 'count')
      .from(table, 't')
      .where('t.postId IN (:...ids)', { ids })
      .groupBy('t.postId')
      .getRawMany<{ postId: number; count: string }>();
    return new Map(rows.map((row) => [Number(row.postId), Number(row.count)]));
  }

  private async findOwned(userId: number, id: number) {
    const post = await this.postRepository.findOneBy({ id });
    if (!post) throw new NotFoundException('게시글을 찾을 수 없습니다');
    if (post.userId !== userId) throw new ForbiddenException('내가 쓴 글만 수정하거나 삭제할 수 있습니다');
    return post;
  }

  // 본인이 POST /uploads로 올린 사진만 허용
  private checkImages(userId: number, urls: string[]) {
    if (urls.some((url) => !this.uploadService.findOwnPublicId(url, userId))) {
      throw new BadRequestException('사진은 POST /uploads로 먼저 올린 주소만 쓸 수 있습니다');
    }
  }

  private async checkLinks({ recipeId, meatCutId }: { recipeId?: number | null; meatCutId?: number | null }) {
    if (recipeId != null && !(await this.recipeRepository.existsBy({ id: recipeId }))) {
      throw new NotFoundException('레시피를 찾을 수 없습니다');
    }
    if (meatCutId != null && !(await this.meatCutRepository.existsBy({ id: meatCutId }))) {
      throw new NotFoundException('부위를 찾을 수 없습니다');
    }
  }

  private async removeImages(userId: number, urls: string[]) {
    await Promise.all(
      urls.map(async (url) => {
        const publicId = this.uploadService.findOwnPublicId(url, userId);
        if (publicId) await this.uploadService.remove(publicId);
      }),
    );
  }
}
