import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { NestFactory, Reflector } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { SWAGGER, SENTRY, NODE_ENV } from 'config';
import helmet from 'helmet';
import * as Sentry from '@sentry/nestjs';

import { CORS } from '@libs/constants';
import { AppLogger, LoggingInterceptor } from '@libs/logger';

export async function bootstrap(
  service: string,
  application: any,
  port: number,
  path: string,
): Promise<void> {
  if (SENTRY.ENABLED && SENTRY.DSN) {
    Sentry.init({
      dsn: SENTRY.DSN,
      environment: NODE_ENV,
      tracesSampleRate: 1.0,
    });
  }

  const logger = new AppLogger('app');
  const app = await NestFactory.create(application);
  app.useGlobalInterceptors(new LoggingInterceptor());

  app.setGlobalPrefix(path);

  app.use(helmet());
  if (SWAGGER.ENABLED) {
    const swaggerOptions = new DocumentBuilder()
      .setTitle(`Signal Lab API ${service}`)
      .addBearerAuth()
      .build();
    const swaggerDocument = SwaggerModule.createDocument(app, swaggerOptions);
    SwaggerModule.setup(`${path}/docs`, app, swaggerDocument, {
      swaggerOptions: {
        persistAuthorization: true,
      },
    });
  }
  app.enableCors(CORS);
  app.useGlobalInterceptors(
    new ClassSerializerInterceptor(app.get(Reflector), {
      excludeExtraneousValues: true,
    }),
  );

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      enableDebugMessages: true,
      skipUndefinedProperties: false,
      skipNullProperties: false,
      skipMissingProperties: false,
      forbidUnknownValues: true,
      disableErrorMessages: false,
    }),
  );

  await app.listen(port, () => {
    logger.log(`${service} port: ${port}`);
    logger.log('✓ Application started');
  });
}
