import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { requestContextStorage } from './request-context';

@Injectable()
export class AuditContextInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const store = requestContextStorage.getStore();

    if (store && req) {
      if (req.user?.id) {
        store.userId = req.user.id;
      }
      if (req.businessId) {
        store.businessId = req.businessId;
      }
    }

    return next.handle();
  }
}
