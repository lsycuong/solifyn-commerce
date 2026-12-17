import { Module, forwardRef } from '@nestjs/common';
import { DiscordService } from './discord.service';
import { DiscordController } from './discord.controller';
import { PrismaService } from '../prisma.service';
import { WebhookModule } from '../webhook/webhook.module';

@Module({
  imports: [forwardRef(() => WebhookModule)],
  controllers: [DiscordController],
  providers: [DiscordService, PrismaService],
  exports: [DiscordService],
})
export class DiscordModule {}
