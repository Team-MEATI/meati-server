import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MeatCut } from '../meat-cut/meat-cut.entity';
import { AuthModule } from '../auth/auth.module';
import { UploadModule } from '../upload/upload.module';
import { ScanRecord } from './scan-record.entity';
import { ScanController } from './scan.controller';
import { ScanHistoryController } from './scan-history.controller';
import { ScanService } from './scan.service';

@Module({
  imports: [TypeOrmModule.forFeature([MeatCut, ScanRecord]), AuthModule, UploadModule],
  controllers: [ScanController, ScanHistoryController],
  providers: [ScanService],
})
export class ScanModule {}
