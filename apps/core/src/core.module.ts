import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { ExceptionsModule } from '@libs/exceptions';
import { HealthModule } from '@libs/health';
import { PrismaModule } from '@libs/prisma';
import { ObservabilityModule, MetricsInterceptor } from '@libs/observability';
import { ScenarioModule } from './scenarios/scenario.module';

import { SERVICES } from '../../services.enum';

@Module({
  imports: [
    HealthModule,
    ExceptionsModule.forRoot({ serverName: SERVICES.CORE }),
    PrismaModule,
    ObservabilityModule,
    ScenarioModule,
  ],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: MetricsInterceptor,
    },
  ],
})
export class CoreModule {}
