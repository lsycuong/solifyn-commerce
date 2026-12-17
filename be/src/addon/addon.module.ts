import { Module } from '@nestjs/common';
import { AddonController } from './addon.controller';
import { AddonService } from './addon.service';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';

@Module({
  controllers: [AddonController],
  providers: [AddonService, PrismaService, RedisService],
  exports: [AddonService],
})
export class AddonModule {}
