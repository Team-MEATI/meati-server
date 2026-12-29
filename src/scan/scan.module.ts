import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MeatCut } from '../meat-cut/meat-cut.entity';
import { AuthModule } from '../auth/auth.module';
import { ScanController } from './scan.controller';
import { ScanService } from './scan.service';

@Module({
  imports: [TypeOrmModule.forFeature([MeatCut]), AuthModule],
  controllers: [ScanController],
  providers: [ScanService],
})
export class ScanModule {}