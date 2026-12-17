import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PrismaService } from '../prisma.service';
import { RedisService } from '../redis/redis.service';
import * as crypto from 'crypto';

@Injectable()
export class JwtOrApiKeyGuard extends AuthGuard('jwt') implements CanActivate {
  constructor(
    private prisma: PrismaService,
    private redis: RedisService,
  ) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    // 1. Try to extract API Key from headers or query parameters
    let apiKey = request.headers['authorization'];
    if (apiKey && apiKey.startsWith('Bearer ') && apiKey.includes('fyn_')) {
      apiKey = apiKey.substring(7);
    } else {
      apiKey = request.headers['x-api-key'] || request.query?.api_key;
    }

    // 2. If an API Key is provided, authenticate using the API Key flow
    if (apiKey && apiKey.startsWith('fyn_')) {
      // Generate SHA-256 hash of the API key for secure lookups
      const keyHash = crypto.createHash('sha256').update(apiKey).digest('hex');

      const cacheKey = `api_key_hash:${keyHash}`;
      let apiKeyRecord = await this.redis.get<any>(cacheKey);

      if (!apiKeyRecord) {
        apiKeyRecord = await this.prisma.apiKey.findUnique({
          where: { keyHash },
          include: {
            business: {
              include: { user: true },
            },
          },
        });

        if (apiKeyRecord) {
          // Cache the resolved API Key record for 5 minutes (300 seconds)
          await this.redis.set(cacheKey, apiKeyRecord, 300);
        }
      }

      if (!apiKeyRecord) {
        throw new UnauthorizedException('Invalid API Key');
      }

      if (apiKeyRecord.business.status === 'deleted') {
        throw new ForbiddenException({
          error: 'BUSINESS_NOT_FOUND_ON_WHOP',
          message: 'The associated business was deleted on Whop.',
        });
      }

      if (apiKeyRecord.status !== 'ACTIVE') {
        throw new UnauthorizedException(
          'API Key has been revoked or is inactive',
        );
      }

      // Check expiration
      if (
        apiKeyRecord.expiresAt &&
        new Date(apiKeyRecord.expiresAt) < new Date()
      ) {
        throw new UnauthorizedException('API Key has expired');
      }

      // Check permissions:
      // If allowWrite is false, block POST, PUT, PATCH, DELETE requests (Read-Only access)
      const writeMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
      if (!apiKeyRecord.allowWrite && writeMethods.includes(request.method)) {
        throw new ForbiddenException('API Key does not have write permission');
      }

      // STRICT MULTI-TENANT ISOLATION CHECK:
      // Verify that if a business ID header is supplied, it strictly matches the business owned by the API Key.
      // This guarantees that Merchant A cannot access Merchant B's business info even if they pass Merchant B's business ID header.
      const headerBusinessId = request.headers['x-business-id'];
      if (headerBusinessId && headerBusinessId !== apiKeyRecord.businessId) {
        throw new ForbiddenException(
          'API Key does not have access to this business',
        );
      }

      // Update lastUsedAt timestamp asynchronously
      this.prisma.apiKey
        .update({
          where: { id: apiKeyRecord.id },
          data: { lastUsedAt: new Date() },
        })
        .catch(() => { });

      // Populate user context and business context on request object
      // This makes it completely compatible with other downstream guards (e.g. BusinessGuard) and decorators (e.g. @ActiveBusiness)
      request.user = {
        id: apiKeyRecord.business.user.id,
        email: apiKeyRecord.business.user.email,
        role: apiKeyRecord.business.user.role,
      };

      request.isApiKey = true;
      request.businessId = apiKeyRecord.businessId;
      request.business = apiKeyRecord.business;

      // Also inject the business ID to header to satisfy BusinessGuard if it runs consecutively
      request.headers['x-business-id'] = apiKeyRecord.businessId;

      return true;
    }

    // 3. Fallback: If no API Key was supplied, authenticate using standard JWT Strategy
    try {
      const isJwtAuthed = await super.canActivate(context);
      return !!isJwtAuthed;
    } catch (err: any) {
      if (err?.message === 'ACCOUNT_LOCKED') {
        throw err;
      }
      throw new UnauthorizedException(
        'Authentication required',
      );
    }
  }
}
