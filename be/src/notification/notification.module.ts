import { Module } from '@nestjs/common';
import { NotificationEmailService } from './notification-email.service';
import { NotificationEmailController } from './notification-email.controller';
import { NotificationDispatcherService } from './notification-dispatcher.service';
import { PrismaService } from '../prisma.service';
import { AuthModule } from '../auth/auth.module';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [AuthModule, MailModule],
  controllers: [NotificationEmailController],
  providers: [
    NotificationEmailService,
    NotificationDispatcherService,
    PrismaService,
  ],
  exports: [NotificationDispatcherService],
})
export class NotificationModule {}
