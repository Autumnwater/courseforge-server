import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

interface JwtPayload {
  userId: string;
  email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || 'courseforge-secret',
    });
  }

  async validate(payload: JwtPayload): Promise<{ userId: string; email: string }> {
    if (!payload.userId) {
      throw new UnauthorizedException('无效的 Token');
    }

    return {
      userId: payload.userId,
      email: payload.email,
    };
  }
}
