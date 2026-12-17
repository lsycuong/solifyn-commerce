import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { RecoveryController } from './recovery.controller';
import { RecoveryService } from './recovery.service';
import { RecoveryProcessor } from './recovery.processor';
import { PrismaService } from '../prisma.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    AuthModule,
    BullModule.registerQueue({
      name: 'recovery_queue',
    }),
  ],
  controllers: [RecoveryController],
  providers: [RecoveryService, RecoveryProcessor, PrismaService],
  exports: [RecoveryService],
})
export class RecoveryModule {}
