import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { FileLogger } from './file-logger';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new FileLogger('Exceptions');

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();
    const req = ctx.getRequest();
    const res = ctx.getResponse();

    const httpStatus =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    const message =
      exception instanceof Error
        ? exception.message
        : String(exception);

    const stack =
      exception instanceof Error
        ? exception.stack
        : undefined;

    try {
      const url = req ? httpAdapter.getRequestUrl(req) : 'unknown';
      const method = req ? httpAdapter.getRequestMethod(req) : 'unknown';
      const ip = req ? (req.headers['x-forwarded-for'] || req.socket?.remoteAddress) : 'unknown';
      const userId = req?.user?.id || 'unauthenticated';

      const errorMsg = `HTTP ${httpStatus} [${method} ${url}] (User: ${userId}, IP: ${ip}) - Message: ${message}`;
      
      if (httpStatus >= 500) {
        this.logger.error(errorMsg, stack);
      } else {
        this.logger.warn(errorMsg);
      }
    } catch (logErr) {
      console.error('Failed to log exception in AllExceptionsFilter:', logErr);
    }

    let extraResponseProps = {};
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      if (typeof response === 'object' && response !== null) {
        extraResponseProps = response;
      }
    }

    const responseBody = {
      statusCode: httpStatus,
      timestamp: new Date().toISOString(),
      path: req ? httpAdapter.getRequestUrl(req) : 'unknown',
      message:
        httpStatus === HttpStatus.INTERNAL_SERVER_ERROR
          ? 'Internal Server Error'
          : message,
      ...extraResponseProps,
    };

    try {
      httpAdapter.reply(res, responseBody, httpStatus);
    } catch (replyErr) {
      console.error('Failed to send HTTP response in AllExceptionsFilter:', replyErr);
    }
  }
}
