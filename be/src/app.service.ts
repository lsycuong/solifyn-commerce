import { Injectable, ForbiddenException } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello(): never {
    throw new ForbiddenException('RBAC: access denied');
  }
}
