import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { User } from './user/user.entity';
import { AuthModule } from './auth/auth.module';
import { MeatCut } from './meat-cut/meat-cut.entity';
import { MeatCutModule } from './meat-cut/meat-cut.module';
import { Recipe } from './recipe/recipe.entity';
import { RecipeStep } from './recipe/recipe-step.entity';
import { RecipeModule } from './recipe/recipe.module';
import { Bookmark } from './bookmark/bookmark.entity';
import { BookmarkModule } from './bookmark/bookmark.module';
import { UserModule } from './user/user.module';
import { UserIngredient } from './ingredient/user-ingredient.entity';
import { IngredientModule } from './ingredient/ingredient.module';
import { ScanRecord } from './scan/scan-record.entity';
import { ScanModule } from './scan/scan.module';
import { UploadModule } from './upload/upload.module';
import { Pairing } from './pairing/pairing.entity';
import { PairingBookmark } from './pairing/pairing-bookmark.entity';
import { PairingModule } from './pairing/pairing.module';
import { Post } from './post/post.entity';
import { PostLike } from './post/post-like.entity';
import { Comment } from './post/comment.entity';
import { PostModule } from './post/post.module';
import { BbqSpot } from './bbq/bbq-spot.entity';
import { BbqModule } from './bbq/bbq.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'mysql',
      host: 'db',
      port: 3306,
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [User, MeatCut, Recipe, RecipeStep, Bookmark, UserIngredient, ScanRecord, Pairing, PairingBookmark, Post, PostLike, Comment, BbqSpot],
      synchronize: true, // 개발 중에만 true, 나중에 실제 서비스할 땐 false로 바꿔야 함
      extra: {
        allowPublicKeyRetrieval: true,
      },
    }),
    TypeOrmModule.forFeature([User]),
    AuthModule,
    MeatCutModule,
    RecipeModule,
    BookmarkModule,
    UserModule,
    IngredientModule,
    ScanModule,
    UploadModule,
    PairingModule,
    PostModule,
    BbqModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
