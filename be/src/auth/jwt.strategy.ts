import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../prisma.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (req: any) => {
          let token = null;
          if (req && req.cookies) {
            const isLive = process.env.NODE_ENV === 'production';
            const tokenCookieName = isLive ? 'solifyn_token_live' : 'solifyn_token_test';
            token = req.cookies['customer_token'] || req.cookies[tokenCookieName];
          }
          return token;
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'super_secret',
    });
  }

  async validate(payload: any) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.subId },
    });
    if (!user) {
      throw new UnauthorizedException();
    }
    if (user.isLocked) {
      throw new UnauthorizedException('ACCOUNT_LOCKED');
    }
    return {
      id: user.id,
      email: user.email,
      role: user.role,
    };
  }
}
