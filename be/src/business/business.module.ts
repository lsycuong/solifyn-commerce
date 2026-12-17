import { Module } from '@nestjs/common';
import { BusinessController } from './business.controller';
import { BusinessService } from './business.service';
import { PrismaService } from '../prisma.service';
import { WhopModule } from '../whop/whop.module';
import { UserModule } from '../user/user.module';

@Module({
  imports: [WhopModule, UserModule],
  controllers: [BusinessController],
  providers: [BusinessService, PrismaService],
  exports: [BusinessService],
})
export class BusinessModule {}
