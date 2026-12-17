import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';

/**
 * OwnerGuard — Must be used AFTER BusinessGuard.
 * Restricts an endpoint to the business owner only.
 * Reads `req.userRole` that BusinessGuard has already resolved and attached.
 */
@Injectable()
export class OwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const role: string | undefined = request.userRole;

    if (role !== 'owner') {
      throw new ForbiddenException(
        'Only the business owner is allowed to perform this action',
      );
    }

    return true;
  }
}
