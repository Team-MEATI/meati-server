import {
  Injectable,
  ConflictException,
  UnauthorizedException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import { OAuth2Client, TokenPayload } from 'google-auth-library';
import { User } from '../user/user.entity';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private googleClient = new OAuth2Client();

  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async signup(dto: SignupDto) {
    const existing = await this.userRepo.findOne({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('이미 가입된 이메일입니다.');
    }

    const hashed = await bcrypt.hash(dto.password, 10);
    const user = this.userRepo.create({
      email: dto.email,
      password: hashed,
      nickname: dto.nickname,
    });
    await this.userRepo.save(user);

    return { id: user.id, email: user.email, nickname: user.nickname };
  }

  async login(dto: LoginDto) {
    const user = await this.userRepo.findOne({ where: { email: dto.email } });
    // 구글로만 가입한 계정은 비밀번호가 없어서 이메일 로그인 불가
    if (!user || !user.password) {
      throw new UnauthorizedException(
        '이메일 또는 비밀번호가 올바르지 않습니다.',
      );
    }

    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException(
        '이메일 또는 비밀번호가 올바르지 않습니다.',
      );
    }

    const token = this.jwtService.sign({ sub: user.id, email: user.email });
    return { accessToken: token };
  }

  async googleLogin(idToken: string) {
    const audience = (process.env.GOOGLE_CLIENT_IDS ?? '')
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean);
    if (audience.length === 0) {
      throw new InternalServerErrorException(
        'GOOGLE_CLIENT_IDS가 설정되지 않았습니다',
      );
    }

    let payload: TokenPayload | undefined;
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience,
      });
      payload = ticket.getPayload();
    } catch {
      throw new UnauthorizedException('유효하지 않은 구글 토큰입니다');
    }
    if (!payload?.email || !payload.email_verified) {
      throw new UnauthorizedException('이메일이 확인되지 않은 구글 계정입니다');
    }

    // 1) 구글로 가입한 적 있음 → 2) 같은 이메일로 가입한 계정에 연결 → 3) 새로 가입
    let user = await this.userRepo.findOneBy({ googleId: payload.sub });
    if (!user) {
      user = await this.userRepo.findOneBy({ email: payload.email });
      if (user) {
        user.googleId = payload.sub;
        await this.userRepo.save(user);
      } else {
        user = await this.userRepo.save(
          this.userRepo.create({
            email: payload.email,
            nickname: payload.name ?? payload.email.split('@')[0],
            googleId: payload.sub,
          }),
        );
      }
    }

    return {
      accessToken: this.jwtService.sign({ sub: user.id, email: user.email }),
    };
  }
}
