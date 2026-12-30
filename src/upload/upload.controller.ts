import { BadRequestException, Controller, Post, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UploadService } from './upload.service';

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10MB

@UseGuards(JwtAuthGuard)
@Controller('uploads')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  // 사진 한 장 올리고 주소 받기 (커뮤니티 글쓰기 등에서 사용)
  @Post()
  @UseInterceptors(FileInterceptor('image', { limits: { fileSize: MAX_IMAGE_BYTES } }))
  async upload(@UploadedFile() image?: { buffer: Buffer }) {
    if (!image) throw new BadRequestException('사진을 보내주세요');
    const { url } = await this.uploadService.upload(image.buffer, 'uploads');
    return { url };
  }
}