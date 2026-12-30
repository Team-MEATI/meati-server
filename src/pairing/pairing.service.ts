import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Recipe } from '../recipe/recipe.entity';
import { Pairing, PairingCategory } from './pairing.entity';
import { PairingBookmark } from './pairing-bookmark.entity';

export interface PairingFilter {
  category?: PairingCategory;
  meatCutId?: number;
  minPrice?: number;
  maxPrice?: number;
}

@Injectable()
export class PairingService {
  constructor(
    @InjectRepository(Pairing)
    private pairingRepository: Repository<Pairing>,
    @InjectRepository(PairingBookmark)
    private bookmarkRepository: Repository<PairingBookmark>,
    @InjectRepository(Recipe)
    private recipeRepository: Repository<Recipe>,
  ) {}

  // 페어링 목록. 가격 필터를 쓰면 가격이 없는 항목은 빠짐
  findAll({ category, meatCutId, minPrice, maxPrice }: PairingFilter) {
    const query = this.pairingRepository
      .createQueryBuilder('pairing')
      .leftJoinAndSelect('pairing.meatCuts', 'meatCut')
      .orderBy('pairing.id', 'ASC');

    if (category) query.andWhere('pairing.category = :category', { category });
    if (minPrice !== undefined) query.andWhere('pairing.priceAud >= :minPrice', { minPrice });
    if (maxPrice !== undefined) query.andWhere('pairing.priceAud <= :maxPrice', { maxPrice });
    if (meatCutId !== undefined) {
      query.innerJoin('pairing.meatCuts', 'filterCut', 'filterCut.id = :meatCutId', { meatCutId });
    }
    return query.getMany();
  }

  // 페어링 상세 + 관련 레시피 + 내가 저장했는지
  async findDetail(id: number, userId?: number) {
    const pairing = await this.pairingRepository.findOne({
      where: { id },
      relations: { meatCuts: true },
    });
    if (!pairing) throw new NotFoundException('페어링을 찾을 수 없습니다');

    const recipes = await this.recipeRepository.find({
      where: { meatCutId: In(pairing.meatCuts.map((cut) => cut.id)) },
      select: { id: true, title: true, imageUrl: true, cookingTime: true, difficulty: true, meatCutId: true },
    });
    const bookmarked = userId
      ? await this.bookmarkRepository.existsBy({ userId, pairingId: id })
      : false;
    return { ...pairing, recipes, bookmarked };
  }

  async addBookmark(userId: number, pairingId: number) {
    if (!(await this.pairingRepository.existsBy({ id: pairingId }))) {
      throw new NotFoundException('페어링을 찾을 수 없습니다');
    }
    const existing = await this.bookmarkRepository.findOneBy({ userId, pairingId });
    if (existing) return existing;

    try {
      return await this.bookmarkRepository.save({ userId, pairingId });
    } catch (e: any) {
      if (e.code === 'ER_NO_REFERENCED_ROW_2') {
        throw new UnauthorizedException('존재하지 않는 사용자입니다. 다시 로그인해주세요');
      }
      throw e;
    }
  }

  async removeBookmark(userId: number, pairingId: number) {
    const result = await this.bookmarkRepository.delete({ userId, pairingId });
    if (!result.affected) throw new NotFoundException('저장하지 않은 페어링입니다');
  }

  findMyBookmarks(userId: number) {
    return this.bookmarkRepository.find({
      where: { userId },
      relations: { pairing: true },
      order: { createdAt: 'DESC', id: 'DESC' },
    });
  }
}
