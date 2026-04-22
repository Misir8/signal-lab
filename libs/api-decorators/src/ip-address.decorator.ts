import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Request } from 'express';
import { getClientIp } from 'request-ip';

export const IpAddress = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): { ipAddress: string | null } => {
    const request = ctx
      .switchToHttp()
      .getRequest<Request & { clientIp?: string }>();

    // eslint-disable-next-line @typescript-eslint/no-unsafe-call
    let ip = (request.clientIp ?? getClientIp(request)) as string | null;

    if (ip?.startsWith('::ffff:')) {
      ip = ip.slice(7);
    }

    return { ipAddress: ip };
  },
);
