import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bookmark } from './bookmark.entity';
import { BookmarkController } from './bookmark.controller';
import { BookmarkService } from './bookmark.service';
import { AuthModule } from '../auth/auth.module';
import { RecipeModule } from '../recipe/recipe.module';

@Module({
  imports: [TypeOrmModule.forFeature([Bookmark]), AuthModule, RecipeModule],
  controllers: [BookmarkController],
  providers: [BookmarkService],
})
export class BookmarkModule {}