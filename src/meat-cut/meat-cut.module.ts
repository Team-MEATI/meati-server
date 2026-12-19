import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MeatCut } from './meat-cut.entity';
import { MeatCutController } from './meat-cut.controller';
import { MeatCutService } from './meat-cut.service';

@Module({
  imports: [TypeOrmModule.forFeature([MeatCut])],
  controllers: [MeatCutController],
  providers: [MeatCutService],
  exports: [MeatCutService],
})
export class MeatCutModule {}