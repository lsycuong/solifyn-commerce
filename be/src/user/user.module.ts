import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { UserCoreService } from './services/user-core.service';
import { PrismaService } from '../prisma.service';

@Module({
  imports: [],
  providers: [
    PrismaService,
    UserCoreService,
    UserService,
  ],
  controllers: [
    UserController,
  ],
  exports: [
    UserCoreService,
    UserService,
  ],
})
export class UserModule {}
