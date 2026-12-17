import { Module } from '@nestjs/common';
import { DeveloperService } from './developer.service';
import { DeveloperController } from './developer.controller';
import { PrismaService } from '../prisma.service';
import { WebhookModule } from '../webhook/webhook.module';

@Module({
  imports: [WebhookModule],
  controllers: [DeveloperController],
  providers: [DeveloperService, PrismaService],
  exports: [DeveloperService],
})
export class DeveloperModule {}
