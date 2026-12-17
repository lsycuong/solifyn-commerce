import { Module } from '@nestjs/common';
import { DigitalFileService } from './digital-file.service';
import { DigitalFileController } from './digital-file.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [DigitalFileController],
  providers: [DigitalFileService, PrismaService],
})
export class DigitalFileModule {}
