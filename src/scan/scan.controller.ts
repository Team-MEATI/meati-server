import {
  BadRequestException,
  Controller,
  HttpCode,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ScanService } from './scan.service';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB

@UseGuards(JwtAuthGuard)
@Controller('scan')
export class ScanController {
  constructor(private readonly scanService: ScanService) {}

  @Post()
  @HttpCode(200)
  @UseInterceptors(FileInterceptor('image', { limits: { fileSize: MAX_IMAGE_BYTES } }))
  scan(@UploadedFile() image?: { buffer: Buffer }) {
    if (!image) throw new BadRequestException('라벨 사진을 보내주세요');
    return this.scanService.scan(image.buffer);
  }
}