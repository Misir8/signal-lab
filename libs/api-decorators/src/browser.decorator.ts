import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';

export const Browser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): { browser: string } => {
    const request = ctx.switchToHttp().getRequest<Request>();
    const userAgent = request.headers['user-agent'];
    return { browser: typeof userAgent === 'string' ? userAgent : 'Unknown' };
  },
);
