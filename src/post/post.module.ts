import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { UploadModule } from '../upload/upload.module';
import { Recipe } from '../recipe/recipe.entity';
import { MeatCut } from '../meat-cut/meat-cut.entity';
import { Post } from './post.entity';
import { PostLike } from './post-like.entity';
import { Comment } from './comment.entity';
import { PostController } from './post.controller';
import { CommentController } from './comment.controller';
import { MyPostController } from './my-post.controller';
import { PostService } from './post.service';
import { CommentService } from './comment.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Post, PostLike, Comment, Recipe, MeatCut]),
    AuthModule,
    UploadModule,
  ],
  controllers: [PostController, CommentController, MyPostController],
  providers: [PostService, CommentService],
})
export class PostModule {}
