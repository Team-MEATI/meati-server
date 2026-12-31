import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BbqSpot } from './bbq-spot.entity';
import { BbqController } from './bbq.controller';
import { BbqService } from './bbq.service';

@Module({
  imports: [TypeOrmModule.forFeature([BbqSpot])],
  controllers: [BbqController],
  providers: [BbqService],
})
export class BbqModule {}
