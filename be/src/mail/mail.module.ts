import { Module, Global } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { MailService } from './mail.service';
import { MailProcessor } from './mail.processor';
import { PrismaService } from '../prisma.service';

@Global()
@Module({
  imports: [
    BullModule.registerQueue({
      name: 'mail_queue',
    }),
  ],
  providers: [MailService, MailProcessor, PrismaService],
  exports: [MailService],
})
export class MailModule {}
