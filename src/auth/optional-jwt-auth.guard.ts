import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';

export interface OptionalAuthRequest extends Request {
  user?: { sub: number; email: string };
}

@Injectable()
export class OptionalJwtAuthGuard implements CanActivate {
  constructor(private jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<OptionalAuthRequest>();
    const [type, token] = request.headers.authorization?.split(' ') ?? [];

    if (type === 'Bearer' && token) {
      try {
        request.user = await this.jwtService.verifyAsync(token);
      } catch {
        // 토큰이 이상해도 막지 않고 비회원으로 처리
      }
    }
    return true; // 항상 통과
  }
}