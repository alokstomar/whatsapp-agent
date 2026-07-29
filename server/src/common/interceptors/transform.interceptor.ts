import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface StandardApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: any;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, StandardApiResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<StandardApiResponse<T>> {
    const req = context.switchToHttp().getRequest();
    const correlationId = req.correlationId || 'req_system';

    return next.handle().pipe(
      map((result) => {
        // If result already formatted or binary stream
        if (result && typeof result === 'object' && 'success' in result) {
          return result;
        }

        const message = result?.message || 'Operation successful';
        const meta = result?.meta || {};
        const data = result?.data !== undefined ? result.data : result;

        return {
          success: true,
          message,
          data,
          meta: {
            ...meta,
            correlationId,
          },
        };
      })
    );
  }
}
