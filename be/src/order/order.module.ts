import { Module } from '@nestjs/common';
import { PaymentsController } from './order.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [PaymentsController],
  providers: [PrismaService],
})
export class PaymentsModule {}
