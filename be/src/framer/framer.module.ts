import { Module } from '@nestjs/common';
import { FramerService } from './framer.service';
import { FramerController } from './framer.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [FramerController],
  providers: [FramerService, PrismaService],
  exports: [FramerService],
})
export class FramerModule {}
