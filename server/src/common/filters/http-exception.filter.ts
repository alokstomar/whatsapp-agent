import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Response, Request } from 'express';
import { ErrorCodesEnum } from '../catalog/error-codes.enum';

@Injectable()
@Catch()
export class GlobalHttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const correlationId = (request as any).correlationId || 'req_system';
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = ErrorCodesEnum.INTERNAL_SERVER_ERROR;
    let message = 'An unexpected internal server error occurred';
    let details: any = null;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const resPayload = exception.getResponse() as any;

      message = typeof resPayload === 'string' ? resPayload : resPayload.message || exception.message;
      code = resPayload.code || this.mapStatusToErrorCode(status);
      details = resPayload.details || (typeof resPayload === 'object' ? resPayload : null);
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    response.status(status).json({
      success: false,
      message,
      error: {
        code,
        details,
        correlationId,
        path: request.url,
        timestamp: new Date().toISOString(),
      },
    });
  }

  private mapStatusToErrorCode(status: number): ErrorCodesEnum {
    switch (status) {
      case HttpStatus.BAD_REQUEST:
        return ErrorCodesEnum.BAD_REQUEST;
      case HttpStatus.UNAUTHORIZED:
        return ErrorCodesEnum.AUTH_UNAUTHORIZED;
      case HttpStatus.FORBIDDEN:
        return ErrorCodesEnum.AUTH_FORBIDDEN;
      case HttpStatus.NOT_FOUND:
        return ErrorCodesEnum.BAD_REQUEST;
      default:
        return ErrorCodesEnum.INTERNAL_SERVER_ERROR;
    }
  }
}
