import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { LicenseCoreService } from './services/license-core.service';
import { LicenseValidationService } from './services/license-validation.service';
import { LicenseInstanceService } from './services/license-instance.service';
import { LicenseRevocationService } from './services/license-revocation.service';

/**
 * @deprecated Use the individual sub-services directly:
 *   - LicenseCoreService (CRUD, key generation)
 *   - LicenseValidationService (verify license)
 *   - LicenseInstanceService (activation & instance management)
 *   - LicenseRevocationService (revoke by payment/membership)
 *
 * This facade is kept for backward compatibility only.
 */
@Injectable()
export class LicenseService {
  // Expose prisma so any legacy code that accesses this.licenseService.prisma keeps working
  public get prisma(): PrismaService {
    return this.licenseCore.prisma;
  }

  constructor(
    public licenseCore: LicenseCoreService,
    public licenseValidation: LicenseValidationService,
    public licenseInstance: LicenseInstanceService,
    public licenseRevocation: LicenseRevocationService,
  ) {}

  // ---- LicenseCoreService ----
  generateKey(): string {
    return this.licenseCore.generateKey();
  }

  async createLicense(data: any, businessId?: string) {
    return this.licenseCore.createLicense(data);
  }

  async recordDownload(licenseId: string) {
    return this.licenseCore.recordDownload(licenseId);
  }

  // Alias used by download.controller.ts (was "incrementInstancesCount" in a stale call)
  async incrementInstancesCount(licenseId: string) {
    return this.licenseCore.recordDownload(licenseId);
  }

  async toggleStatus(id: string, businessId: string) {
    return this.licenseCore.toggleStatus(id, businessId);
  }

  async findAllByMerchant(merchantId: string, businessId: string) {
    return this.licenseCore.findAllByMerchant(merchantId, businessId);
  }

  async findOne(id: string, merchantId: string, businessId: string) {
    return this.licenseCore.findOne(id, merchantId, businessId);
  }

  async updateLicense(
    id: string,
    merchantId: string,
    businessId: string,
    data: any,
  ) {
    return this.licenseCore.updateLicense(id, merchantId, businessId, data);
  }

  // ---- LicenseValidationService ----
  async verifyLicense(
    productId: string | undefined,
    key: string,
    paymentId?: string,
  ) {
    return this.licenseValidation.verifyLicense(productId, key, paymentId);
  }

  // ---- LicenseInstanceService ----
  async activateLicenseWithInstance(
    productId: string,
    key: string,
    instanceData: {
      instanceName?: string;
      instanceId?: string;
      ipAddress?: string;
    },
    paymentId?: string,
  ) {
    return this.licenseInstance.activateLicenseWithInstance(
      productId,
      key,
      instanceData,
      paymentId,
    );
  }

  async getLicenseInstances(licenseId: string, businessId?: string) {
    return this.licenseInstance.getLicenseInstances(licenseId, businessId);
  }

  async deactivateInstance(instanceId: string, licenseId?: string) {
    return this.licenseInstance.deactivateInstance(instanceId, licenseId);
  }

  async getLicenseInstance(instanceId: string, businessId: string) {
    return this.licenseInstance.getLicenseInstance(instanceId, businessId);
  }

  async updateLicenseInstance(
    instanceId: string,
    businessId: string,
    data: any,
  ) {
    return this.licenseInstance.updateLicenseInstance(
      instanceId,
      businessId,
      data,
    );
  }

  // ---- LicenseRevocationService ----
  async deactivateLicense(productId: string, key: string, instanceId: string) {
    return this.licenseRevocation.deactivateLicense(productId, key, instanceId);
  }

  async revokeByPaymentId(paymentId: string) {
    return this.licenseRevocation.revokeByPaymentId(paymentId);
  }

  async revokeByMembershipId(membershipId: string) {
    return this.licenseRevocation.revokeByMembershipId(membershipId);
  }

  async suspendByMembershipId(membershipId: string) {
    return this.licenseRevocation.suspendByMembershipId(membershipId);
  }

  async resumeByMembershipId(membershipId: string) {
    return this.licenseRevocation.resumeByMembershipId(membershipId);
  }
}
