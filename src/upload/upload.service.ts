import { BadGatewayException, BadRequestException, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';

export interface UploadedImage {
  url: string;
  publicId: string; // Cloudinary에서 사진을 지울 때 필요
}

@Injectable()
export class UploadService {
  private readonly logger = new Logger(UploadService.name);

  constructor(private config: ConfigService) {
    cloudinary.config({
      cloud_name: config.get<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: config.get<string>('CLOUDINARY_API_KEY'),
      api_secret: config.get<string>('CLOUDINARY_API_SECRET'),
      secure: true,
    });
  }

  // 사진 올리기. folder로 용도별(라벨, 커뮤니티 등)로 나눠 저장
  async upload(image: Buffer, folder: string): Promise<UploadedImage> {
    try {
      const result = await this.send(image, folder);
      return { url: result.secure_url, publicId: result.public_id };
    } catch (error: any) {
      const message = String(error?.message ?? error);
      if (/invalid image|unsupported|format .* not allowed/i.test(message)) {
        throw new BadRequestException('사진 파일이 아닙니다');
      }
      this.logger.error(`사진 저장 실패: ${error?.http_code ?? ''} ${message}`);
      throw new BadGatewayException('사진을 저장하지 못했습니다. 잠시 후 다시 시도해주세요');
    }
  }

  // 이 사용자가 POST /uploads로 올린 사진이면 publicId를, 아니면 null을 돌려줌
  findOwnPublicId(url: string, userId: number): string | null {
    const base = `https://res.cloudinary.com/${this.config.get<string>('CLOUDINARY_CLOUD_NAME')}/image/upload/`;
    if (!url.startsWith(base)) return null;
    const match = /^(?:v\d+\/)?(meati\/uploads\/(\d+)\/[\w-]+)\.jpg$/.exec(url.slice(base.length));
    return match && Number(match[2]) === userId ? match[1] : null;
  }

  // 사진 지우기. 실패해도 앱 기능은 막지 않고 로그만 남김
  async remove(publicId: string) {
    try {
      await cloudinary.uploader.destroy(publicId, { invalidate: true });
    } catch (error: any) {
      this.logger.error(`사진 삭제 실패(${publicId}): ${error?.message ?? error}`);
    }
  }

  private send(image: Buffer, folder: string): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: `meati/${folder}`,
          resource_type: 'image',
          format: 'jpg',
          // 긴 쪽을 1600px로 줄여서 저장 (무료 용량 아끼기)
          transformation: { width: 1600, height: 1600, crop: 'limit', quality: 'auto' },
          timeout: 30_000,
        },
        (error, result) => {
          if (error) reject(error);
          else if (result) resolve(result);
          else reject(new Error('Cloudinary 응답이 비어 있음'));
        },
      );
      stream.on('error', reject);
      stream.end(image);
    });
  }
}