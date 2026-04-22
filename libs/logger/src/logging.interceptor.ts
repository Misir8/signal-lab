import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpException,
} from '@nestjs/common';
import { Request } from 'express';

import { Observable, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

import { IAbstractError } from '@libs/exceptions';
import { AppLogger } from '@libs/logger';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private logger = new AppLogger(LoggingInterceptor.name);

  private instanceOfAbstractError(object: any): object is IAbstractError {
    return typeof object === 'object' && object !== null && 'details' in object;
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const { user } = context.switchToHttp().getRequest();
    const req = context.switchToHttp().getRequest() as Request;
    const body = Array.isArray(req.body) ? [...req.body] : { ...req.body };
    if (body.password) {
      body.password = '***';
    }
    const logObject = {
      body,
      user,
      originalUrl: decodeURI(context.getArgByIndex(0).originalUrl),
      query: req.query,
      path: req.route.path,
      method: req.method,
      params: req.params,
    };

    const now = Date.now();
    return next
      .handle()
      .pipe(
        tap(() => {
          const ms = Date.now() - now;
          const message = { ...logObject, ms };
          if (
            !process.env.NODE_ENV ||
            ['development', 'test'].includes(process.env.NODE_ENV)
          ) {
            this.logger.debug(
              `[${message.method}] :: OK :: ${message.originalUrl} user(${message.user?.id || null})`,
            );
          } else {
            this.logger.debug(message);
          }
        }),
      )
      .pipe(
        catchError((error: Error | HttpException) => {
          const details = this.instanceOfAbstractError(error)
            ? error.details
            : error.message;
          const ms = Date.now() - now;
          const status =
            error instanceof HttpException ? error.getStatus() : 500;
          const message = { ...logObject, ms, status, details };
          if (
            !process.env.NODE_ENV ||
            ['development', 'test'].includes(process.env.NODE_ENV)
          ) {
            this.logger.debug(
              `[${message.method}] :: ${status} :: ${message.originalUrl} :: user(${message.user?.id || null}) ${
                details && ` :: details (${JSON.stringify(details)})`
              }`,
            );
          } else {
            this.logger.debug(message);
          }
          return throwError(error);
        }),
      );
  }
}
