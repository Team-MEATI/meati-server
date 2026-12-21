import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { UpdatePreferencesDto } from './update-preferences.dto';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async getMe(userId: number) {
    const user = await this.userRepository.findOneBy({ id: userId });
    if (!user) throw new UnauthorizedException('존재하지 않는 사용자입니다. 다시 로그인해주세요');
    const { password, googleId, ...profile } = user; // 비밀번호는 빼고 보냄
    return profile;
  }

  async updatePreferences(userId: number, dto: UpdatePreferencesDto) {
    await this.getMe(userId);
    await this.userRepository.update(userId, { ...dto, onboardingCompleted: true });
    return this.getMe(userId);
  }
}