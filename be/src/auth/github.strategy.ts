import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-github2';
import { Injectable } from '@nestjs/common';
import { AuthService } from './auth.service';

@Injectable()
export class GithubStrategy extends PassportStrategy(Strategy, 'github') {
  constructor(private authService: AuthService) {
    super({
      clientID: process.env.GITHUB_CLIENT_ID || 'placeholder',
      clientSecret: process.env.GITHUB_CLIENT_SECRET || 'placeholder',
      callbackURL: process.env.GITHUB_CALLBACK_URL || 'placeholder',
      scope: ['user:email'],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: any,
    done: any,
  ): Promise<any> {
    const { username, emails, photos, id, displayName } = profile;
    const email = emails?.[0]?.value || `${username}@github.placeholder.com`;
    
    // Extract first and last name if possible from displayName
    let firstName = displayName || username;
    let lastName = '';
    if (displayName && displayName.includes(' ')) {
      const parts = displayName.split(' ');
      firstName = parts[0];
      lastName = parts.slice(1).join(' ');
    }

    const user = {
      githubId: id,
      email,
      firstName,
      lastName,
      picture: photos?.[0]?.value || null,
      accessToken,
    };
    done(null, user);
  }
}
