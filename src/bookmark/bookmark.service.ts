import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Bookmark } from './bookmark.entity';
import { RecipeService } from '../recipe/recipe.service';

@Injectable()
export class BookmarkService {
  constructor(
    @InjectRepository(Bookmark)
    private bookmarkRepository: Repository<Bookmark>,
    private recipeService: RecipeService,
  ) {}

  async add(userId: number, recipeId: number) {
    await this.recipeService.findOne(recipeId); // 없는 레시피면 404
    const existing = await this.bookmarkRepository.findOneBy({ userId, recipeId });
    if (existing) return existing; // 이미 저장했으면 그대로 반환
    return this.bookmarkRepository.save({ userId, recipeId });
  }

  async remove(userId: number, recipeId: number) {
    const result = await this.bookmarkRepository.delete({ userId, recipeId });
    if (!result.affected) throw new NotFoundException('저장하지 않은 레시피입니다');
  }

  findMine(userId: number) {
    return this.bookmarkRepository.find({
      where: { userId },
      relations: { recipe: true },
      order: { createdAt: 'DESC' },
    });
  }
}