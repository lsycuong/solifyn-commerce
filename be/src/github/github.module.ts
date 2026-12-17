import { Module, forwardRef } from '@nestjs/common';
import { GithubService } from './github.service';
import { GithubController } from './github.controller';
import { EntitlementGrantController } from './entitlement-grant.controller';
import { PrismaService } from '../prisma.service';
import { WebhookModule } from '../webhook/webhook.module';
import { DiscordModule } from '../discord/discord.module';

@Module({
  imports: [forwardRef(() => WebhookModule), DiscordModule],
  controllers: [GithubController, EntitlementGrantController],
  providers: [GithubService, PrismaService],
  exports: [GithubService],
})
export class GithubModule {}
