import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { Recipe } from '../recipe/recipe.entity';
import { Pairing } from './pairing.entity';
import { PairingBookmark } from './pairing-bookmark.entity';
import { PairingController } from './pairing.controller';
import { PairingBookmarkController } from './pairing-bookmark.controller';
import { PairingService } from './pairing.service';

@Module({
  imports: [TypeOrmModule.forFeature([Pairing, PairingBookmark, Recipe]), AuthModule],
  controllers: [PairingController, PairingBookmarkController],
  providers: [PairingService],
})
export class PairingModule {}
