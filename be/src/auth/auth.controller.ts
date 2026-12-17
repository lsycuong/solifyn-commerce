import {
  Controller,
  Post,
  Body,
  UnauthorizedException,
  Get,
  Request,
  UseGuards,
  Patch,
  Res,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { PrismaService } from '../prisma.service';
import { AuthGuard } from '@nestjs/passport';
import { ThrottlerGuard, Throttle, SkipThrottle } from '@nestjs/throttler';
import * as express from 'express';
import { UserService } from '../user/user.service';
import { SyncLoginDto } from './dto/sync-login.dto';

// Helper function to extract base cookie domain dynamically based on incoming host/referer URL.
const getCookieDomain = (url: string): string | undefined => {
  if (!url) return undefined;
  if (url.includes('localhost') || url.includes('127.0.0.1')) {
    return undefined; // Let browser handle default for localhost
  }
  
  try {
    const parsedUrl = new URL(url.startsWith('http') ? url : `https://${url}`);
    const hostname = parsedUrl.hostname;
    
    // For dashboard on app.solifyn.com or dashboard.solifyn.com
    if (hostname === 'app.solifyn.com' || hostname === 'dashboard.solifyn.com') {
      return 'solifyn.com';
    }
    
    // For test subdomains (*.test.solifyn.store)
    if (hostname.endsWith('.test.solifyn.store')) {
      return 'test.solifyn.store';
    }
    
    // For production storefront subdomains (*.solifyn.store)
    if (hostname.endsWith('.solifyn.store')) {
      return 'solifyn.store';
    }
    
    return hostname;
  } catch (e) {
    return undefined;
  }
};

const COOKIE_OPTIONS = (res: express.Response, refererOrUrl?: string) => {
  const options: any = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };

  // Development environment doesn't need explicit domains
  if (process.env.NODE_ENV !== 'production') {
    return options;
  }

  // Use dynamic domain from referer/url if available, fallback to env variable if set
  const domain = (refererOrUrl ? getCookieDomain(refererOrUrl) : undefined) || process.env.COOKIE_DOMAIN;
  if (domain && domain !== 'localhost') {
    options.domain = domain;
  }

  return options;
};

// Determines whether a URL belongs to the storefront (*.solifyn.store / localhost:3002)
// vs the dashboard (app.solifyn.com / localhost:3000)
const isStorefrontUrl = (url: string): boolean => {
  if (!url) return false;
  // Local development
  if (url.includes('localhost:3002')) return true;
  if (url.includes('localhost:3000') || url.includes('localhost:3001')) return false;
  // Production: app.solifyn.com is dashboard, *.solifyn.store is storefront
  if (url.includes('app.solifyn.com') || url.includes('dashboard.solifyn.com')) return false;
  if (/\.solifyn\.store/.test(url)) return true;
  return true;
};

const getCookieName = (refererOrUrl: string): string => {
  const isLive = process.env.NODE_ENV === 'production';
  if (isStorefrontUrl(refererOrUrl)) {
    return 'customer_token';
  }
  return isLive ? 'solifyn_token_live' : 'solifyn_token_test';
};

import { ExecutionContext, Injectable } from '@nestjs/common';

@Injectable()
export class GoogleStateGuard extends AuthGuard('google') {
  getAuthenticateOptions(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const redirectTo = req.query.redirect_to;
    if (redirectTo) {
      return {
        state: Buffer.from(redirectTo as string).toString('base64'),
      };
    }
    return {};
  }
}

@Injectable()
export class GithubStateGuard extends AuthGuard('github') {
  getAuthenticateOptions(context: ExecutionContext) {
    const req = context.switchToHttp().getRequest();
    const redirectTo = req.query.redirect_to;
    if (redirectTo) {
      return {
        state: Buffer.from(redirectTo as string).toString('base64'),
      };
    }
    return {};
  }
}

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private prisma: PrismaService,
    private userService: UserService,
  ) {}

  // OTP send: max 3 requests per minute per IP to prevent SMS bombing
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 3, ttl: 60000 } })
  @Post('otp/send')
  async sendOtp(@Body('email') email: string) {
    return this.authService.sendOtp(email);
  }

  // OTP verify: max 5 attempts per minute to prevent brute-force
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @Post('otp/verify')
  async verifyOtp(
    @Request() req: any,
    @Body('email') email: string,
    @Body('code') code: string,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const result = await this.authService.verifyOtp(email, code);
    const referer = req.headers.referer || '';
    const cookieName = getCookieName(referer);
    res.cookie(cookieName, result.access_token, COOKIE_OPTIONS(res, referer));
    return result;
  }

  @SkipThrottle()
  @Get('google')
  @UseGuards(GoogleStateGuard)
  async googleAuth(@Request() req: any) {}

  @SkipThrottle()
  @Get('google/callback')
  @UseGuards(AuthGuard('google'))
  async googleAuthRedirect(@Request() req: any, @Res() res: express.Response) {
    const result = await this.authService.validateGoogleUser(req.user);

    // Find user to check onboarding status
    const user = await this.prisma.user.findUnique({
      where: { email: req.user.email },
    });

    const frontendUrl =
      process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    let targetUrl = `${frontendUrl}/vi/auth/callback`;
    if (req.query.state) {
      try {
        const decoded = Buffer.from(req.query.state as string, 'base64').toString('utf-8');
        if (decoded.startsWith('http://') || decoded.startsWith('https://')) {
          targetUrl = decoded;
        }
      } catch (e) {
        console.error('Failed to decode state URL:', e);
      }
    }

    const cookieName = getCookieName(targetUrl);
    res.cookie(cookieName, result.access_token, COOKIE_OPTIONS(res, targetUrl));

    const urlObj = new URL(targetUrl);
    urlObj.searchParams.set('token', result.access_token);
    urlObj.searchParams.set('onboarded', String(user?.isOnboarded || false));
    return res.redirect(urlObj.toString());
  }

  @SkipThrottle()
  @Get('github')
  @UseGuards(GithubStateGuard)
  async githubAuth(@Request() req: any) {}

  @SkipThrottle()
  @Get('github/callback')
  @UseGuards(AuthGuard('github'))
  async githubAuthRedirect(@Request() req: any, @Res() res: express.Response) {
    const result = await this.authService.validateGithubUser(req.user);

    // Find user to check onboarding status
    const user = await this.prisma.user.findUnique({
      where: { email: req.user.email },
    });

    const frontendUrl =
      process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

    let targetUrl = `${frontendUrl}/vi/auth/callback`;
    if (req.query.state) {
      try {
        const decoded = Buffer.from(req.query.state as string, 'base64').toString('utf-8');
        if (decoded.startsWith('http://') || decoded.startsWith('https://')) {
          targetUrl = decoded;
        }
      } catch (e) {
        console.error('Failed to decode state URL:', e);
      }
    }

    const cookieName = getCookieName(targetUrl);
    res.cookie(cookieName, result.access_token, COOKIE_OPTIONS(res, targetUrl));

    const urlObj = new URL(targetUrl);
    urlObj.searchParams.set('token', result.access_token);
    urlObj.searchParams.set('onboarded', String(user?.isOnboarded || false));
    return res.redirect(urlObj.toString());
  }

  @UseGuards(JwtAuthGuard)
  @Patch('onboarding')
  async completeOnboarding(@Request() req: any, @Body() body: any) {
    const rawIp =
      req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const ip = (Array.isArray(rawIp) ? rawIp[0] : rawIp)
      .split(',')
      .shift()
      ?.trim() || 'unknown';
    const userAgent = req.headers['user-agent'] || 'unknown';

    return this.authService.completeOnboarding(req.user.id, body, {
      ipAddress: ip,
      userAgent,
    });
  }

  @Post('login')
  async login(
    @Request() req: any,
    @Body() body: any,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const user = await this.authService.validateUser(
      body.email,
      body.password,
    );
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    // Sanitize IP: take only the first address in x-forwarded-for chain
    // to prevent IP spoofing by injecting a fake IP as the first entry
    const rawIp =
      req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const ip = (Array.isArray(rawIp) ? rawIp[0] : rawIp)
      .split(',')
      .shift()
      ?.trim() || 'unknown';
    const result = await this.authService.login(
      user,
      Array.isArray(ip) ? ip[0] : ip,
    );
    const referer = req.headers.referer || '';
    const cookieName = getCookieName(referer);
    res.cookie(cookieName, result.access_token, COOKIE_OPTIONS(res, referer));
    return result;
  }

  @Post('sync-login')
  async syncLogin(
    @Request() req: any,
    @Body() body: SyncLoginDto,
    @Res({ passthrough: true }) res: express.Response,
  ) {
    const rawIp =
      req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
    const ip = (Array.isArray(rawIp) ? rawIp[0] : rawIp)
      .split(',')
      .shift()
      ?.trim() || 'unknown';

    const result = await this.authService.syncLogin(
      body.liveToken,
      Array.isArray(ip) ? ip[0] : ip,
    );

    const referer = req.headers.referer || '';
    const cookieName = getCookieName(referer);
    res.cookie(cookieName, result.access_token, COOKIE_OPTIONS(res, referer));

    return result;
  }

  @Post('logout')
  async logout(@Request() req: any, @Res({ passthrough: true }) res: express.Response) {
    const referer = req.headers.referer || '';
    const cookieName = getCookieName(referer);
    res.clearCookie(cookieName, {
      domain:
        process.env.NODE_ENV === 'production'
          ? getCookieDomain(referer)
          : undefined,
      path: '/',
    });
    return { success: true };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Request() req: any) {
    const businessId = req.headers['x-business-id'] as string | undefined;
    const user = await this.userService.getUserForAuth(
      req.user.id,
      businessId,
    );
    if (!user) throw new UnauthorizedException();
    return user;
  }
}
