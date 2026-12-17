import { Module } from '@nestjs/common';
import { LicenseService } from './license.service';
import { LicenseCoreService } from './services/license-core.service';
import { LicenseValidationService } from './services/license-validation.service';
import { LicenseInstanceService } from './services/license-instance.service';
import { LicenseRevocationService } from './services/license-revocation.service';
import { LicenseController } from './license.controller';
import { LicenseClientController } from './license-client.controller';
import { PrismaService } from '../prisma.service';
import { SvixService } from '../webhook/svix.service';

@Module({
  imports: [],
  providers: [
    PrismaService,
    SvixService,
    LicenseCoreService,
    LicenseValidationService,
    LicenseInstanceService,
    LicenseRevocationService,
    LicenseService, // Facade — kept for backward compat
  ],
  controllers: [LicenseController, LicenseClientController],
  exports: [
    LicenseCoreService,
    LicenseValidationService,
    LicenseInstanceService,
    LicenseRevocationService,
    LicenseService, // Facade — kept for backward compat
  ],
})
export class LicenseModule {}
