import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { requestContextStorage } from './request-context';

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const rawIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
    const ipAddress = Array.isArray(rawIp) ? rawIp[0] : (rawIp as string);
    const userAgent = req.headers['user-agent'];

    requestContextStorage.run({ ipAddress, userAgent }, () => {
      next();
    });
  }
}
