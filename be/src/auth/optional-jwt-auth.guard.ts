import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(err, user, info) {
    // If there is an error or no user is found, return null instead of throwing an UnauthorizedException
    if (err || !user) {
      return null;
    }
    return user;
  }
}
