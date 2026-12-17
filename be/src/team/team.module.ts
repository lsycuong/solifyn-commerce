import { Module } from '@nestjs/common';
import { TeamService } from './team.service';
import { TeamController, TeamInviteController } from './team.controller';
import { PrismaService } from '../prisma.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [AuthModule],
  controllers: [TeamController, TeamInviteController],
  providers: [TeamService, PrismaService],
})
export class TeamModule {}
