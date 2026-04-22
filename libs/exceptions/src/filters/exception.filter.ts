import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Inject,
} from '@nestjs/common';
import { Response } from 'express';
import {
  ErrorDetail,
  IAbstractError,
  InternalServerError,
} from '@libs/exceptions';
import { AppLogger } from '@libs/logger';
import { SENTRY_TOKEN, SentryService } from '../services/sentry.service';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new AppLogger(HttpExceptionFilter.name);

  constructor(@Inject(SENTRY_TOKEN) private sentryService: SentryService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const type = host.getType();

    if (type === 'http') {
      const ctx = host.switchToHttp();
      const response: Response = ctx.getResponse();

      if (exception instanceof HttpException) {
        const status = exception?.getStatus();

        // Логируем серверные ошибки в Sentry
        if (status >= 500) {
          this.sentryService.error(exception);
        }

        // Обрабатываем все HTTP ошибки (400-599)
        if (status >= 400 && status < 600) {
          const errors: ErrorDetail[] = this.instanceOfAbstractError(exception)
            ? exception.details
            : [{ field: '', message: exception.message }];

          this.logger.error(exception.message);
          response.status(status).json({ status, errors });
          return;
        }
      }
    }

    let error;

    if (exception instanceof InternalServerError) {
      error = exception.details[0];
    } else {
      error =
        exception instanceof Error
          ? exception
          : new Error(JSON.stringify(exception));
    }

    this.logger.error(error.message);
    this.sentryService.error(exception as any);

    if (type === 'http') {
      const ctx = host.switchToHttp();
      const response: Response = ctx.getResponse();
      response.status(500).json({
        status: 500,
        errors: [{ field: '', message: 'Internal Server Error' }],
      });
    }
  }

  private instanceOfAbstractError(object: any): object is IAbstractError {
    return typeof object === 'object' && object !== null && 'details' in object;
  }
}
