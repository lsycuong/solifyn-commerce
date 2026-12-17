import {
  Controller,
  Get,
  Query,
  Param,
  Redirect,
  NotFoundException,
  BadRequestException,
  Post,
  Body,
  UseGuards,
} from '@nestjs/common';
import { ThrottlerGuard, Throttle } from '@nestjs/throttler';
import { LicenseService } from './license.service';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiParam,
  ApiExcludeEndpoint,
} from '@nestjs/swagger';
import { ClientVerifyDto } from './dto/client-verify.dto';
import { ClientActivateDto } from './dto/client-activate.dto';
import { ClientDeactivateDto } from './dto/client-deactivate.dto';
import { LicenseValidationResponseDto } from './dto/license-validation-response.dto';
import { InstanceResponseDto } from './dto/instance-response.dto';

@ApiTags('License Keys (Client)')
@UseGuards(ThrottlerGuard)
@Throttle({ default: { limit: 10, ttl: 60000 } })
@Controller('licenses')
export class LicenseClientController {
  constructor(private licenseService: LicenseService) { }

  @Post('verify')
  @ApiOperation({
    operationId: 'licenses:verify',
    summary: 'Validate License Key',
    description:
      'Verify if a software license key is valid, active, and has not exceeded its limits.',
  })
  @ApiBody({ type: ClientVerifyDto })
  @ApiResponse({
    status: 200,
    type: LicenseValidationResponseDto,
    description: 'License is valid.',
  })
  async verifyLicense(@Body() body: ClientVerifyDto) {
    try {
      const rawBody = body as any;
      const license = await this.licenseService.verifyLicense(
        body.productId,
        body.key,
        rawBody.paymentId,
      );
      return {
        success: true,
        valid: true,
        license: {
          id: license.id,
          key: license.key,
          status: license.status,
          activationLimit: license.activationLimit,
          activationMessage: license.activationMessage,
          expiresAt: license.expiresAt,
          product: license.product
            ? {
              id: license.product.id,
              name: license.product.name,
              digitalLink: license.product.digitalLink,
            }
            : undefined,
        },
      };
    } catch {
      return {
        success: false,
        valid: false,
      };
    }
  }

  @Post('activate')
  @ApiOperation({
    operationId: 'licenses:activate',
    summary: 'Activate License Key',
    description:
      'Register and activate a device or instance for a specific license key.',
  })
  @ApiBody({ type: ClientActivateDto })
  @ApiResponse({
    status: 200,
    type: InstanceResponseDto,
    description: 'Activation successful.',
  })
  async activateLicense(@Body() body: ClientActivateDto) {
    const rawBody = body as any;
    const resolvedKey = body.key || rawBody.licenseKey;
    const deviceIdentifier = body.deviceIdentifier || rawBody.instanceId;
    const name = body.name || rawBody.instanceName;
    let resolvedProductId: string = rawBody.productId || '';

    if (!resolvedKey) {
      throw new BadRequestException('License key is required');
    }

    // If productId not provided, resolve it from the license key directly
    if (!resolvedProductId) {
      const license = await (
        this.licenseService as any
      ).prisma.license.findUnique({
        where: { key: resolvedKey?.trim().toUpperCase() },
        select: { productId: true },
      });
      resolvedProductId = license?.productId || '__bypass__';
    }

    return this.licenseService.activateLicenseWithInstance(
      resolvedProductId,
      resolvedKey,
      {
        instanceName: name,
        instanceId: deviceIdentifier,
      },
      rawBody.paymentId,
    );
  }

  @Get('instances/:licenseId')
  @ApiOperation({
    operationId: 'licenses:instances',
    summary: 'Get Active Instances',
    description:
      'List all active devices or server instances linked to a specific license key.',
  })
  @ApiParam({
    name: 'licenseId',
    description: 'The unique license key ID.',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    type: [InstanceResponseDto],
    description: 'Successfully retrieved active instances.',
  })
  async getInstances(@Param('licenseId') licenseId: string) {
    return this.licenseService.getLicenseInstances(licenseId);
  }

  @Post('deactivate/:instanceId')
  @ApiOperation({
    operationId: 'licenses:deactivate',
    summary: 'Deactivate Instance',
    description:
      'Deactivate or unregister an active device instance from a license key.',
  })
  @ApiParam({
    name: 'instanceId',
    description: 'The unique device instance ID.',
    format: 'uuid',
  })
  @ApiBody({ type: ClientDeactivateDto })
  @ApiResponse({
    status: 200,
    description: 'Instance deactivated successfully.',
    schema: {
      type: 'object',
      properties: {
        success: {
          type: 'boolean',
        },
      },
    },
  })
  async deactivateInstance(
    @Param('instanceId') instanceId: string,
    @Body() body: ClientDeactivateDto,
  ) {
    const rawBody = body as any;
    const resolvedKey = body.key || rawBody.licenseKey;
    if (resolvedKey) {
      const license = await (
        this.licenseService as any
      ).prisma.license.findUnique({
        where: { key: resolvedKey.trim().toUpperCase() },
      });
      if (!license) {
        throw new NotFoundException('License key not found');
      }
      await this.licenseService.deactivateInstance(instanceId, license.id);
    } else {
      await this.licenseService.deactivateInstance(instanceId);
    }
    return { success: true };
  }

  @Get('download/:productId')
  @ApiExcludeEndpoint() // Exclude download redirect from client public docs
  @Redirect()
  async downloadProduct(
    @Param('productId') productId: string,
    @Query('key') key: string,
    @Query('paymentId') paymentId?: string,
    @Query('fileIndex') fileIndex?: string,
  ) {
    if (!key) {
      throw new BadRequestException(
        'License key is required to access this file.',
      );
    }

    // 1. Verify license
    const license = await this.licenseService.verifyLicense(
      productId,
      key,
      paymentId,
    );

    let finalUrl: string | null = null;

    // 2. Try to get link from filesSnapshot if fileIndex is provided
    if (fileIndex !== undefined && license.paymentId) {
      const payment = await (
        this.licenseService as any
      ).prisma.payment.findFirst({
        where: {
          OR: [{ id: license.paymentId }, { whopId: license.paymentId }],
        },
      });

      if (payment && payment.filesSnapshot) {
        const files = payment.filesSnapshot as any[];
        const idx = parseInt(fileIndex);
        if (files[idx] && files[idx].url) {
          finalUrl = files[idx].url;
        }
      }
    }

    // 3. Fallback to product digitalLink
    if (!finalUrl) {
      if (!license.product || !license.product.digitalLink) {
        throw new NotFoundException(
          'Digital asset link not configured for this product.',
        );
      }
      finalUrl = license.product.digitalLink;
    }

    // 4. Record download usage
    await this.licenseService.recordDownload(license.id);

    // 5. Redirect to the actual digital asset
    if (
      finalUrl &&
      !finalUrl.startsWith('http://') &&
      !finalUrl.startsWith('https://')
    ) {
      finalUrl = `https://${finalUrl}`;
    }

    return { url: finalUrl };
  }
}
