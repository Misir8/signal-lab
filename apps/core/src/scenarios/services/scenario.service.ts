import { Injectable } from '@nestjs/common';
import { ScenarioType, ScenarioStatus, Scenario } from '@prisma/client';
import * as Sentry from '@sentry/nestjs';
import {
  RunScenarioDTO,
  RunScenarioResponseDTO,
  ScenarioResultDTO,
} from '../dtos/scenario.dtos';
import { ScenarioRepository } from '../repositories/scenario.repository';
import { NotFoundError, BadRequestError } from '@libs/exceptions';
import { ERRORS } from '@libs/constants';
import { MetricsService } from '@libs/observability';
import { AppLogger } from '@libs/logger';

@Injectable()
export class ScenarioService {
  private readonly logger = new AppLogger(ScenarioService.name);

  constructor(
    private readonly scenarioRepository: ScenarioRepository,
    private readonly metricsService: MetricsService,
  ) {}

  async runScenario(
    request: RunScenarioDTO & { type: ScenarioType },
  ): Promise<RunScenarioResponseDTO> {
    const scenario = await this.scenarioRepository.create({
      name: request.name || this.getDefaultScenarioName(request.type),
      type: request.type,
      status: ScenarioStatus.RUNNING,
      metadata: request.metadata || {},
    });

    this.logger.log({
      msg: 'Scenario started',
      scenarioId: scenario.id,
      type: request.type,
    });

    this.metricsService.recordScenarioStart(request.type);

    this.executeScenario(scenario.id, request.type).catch((error: unknown) => {
      const errorMsg = error instanceof Error ? error.message : 'Unknown error';
      this.logger.error({
        msg: 'Scenario execution failed',
        scenarioId: scenario.id,
        error: errorMsg,
      });
    });

    return {
      id: scenario.id,
      status: scenario.status,
      startedAt: scenario.startedAt,
    };
  }

  async getScenarios(): Promise<ScenarioResultDTO[]> {
    const scenarios = await this.scenarioRepository.findMany(50);
    return scenarios.map((scenario) => this.mapToScenarioResult(scenario));
  }

  async getScenario(id: string): Promise<ScenarioResultDTO> {
    const scenarioDb = await this.scenarioRepository.findById(id);
    const scenario = scenarioDb ? this.mapToScenarioResult(scenarioDb) : null;

    if (!scenario) {
      throw new NotFoundError([
        { field: '', message: ERRORS.SCENARIO_NOT_FOUND_ERROR },
      ]);
    }

    return scenario;
  }

  private async executeScenario(id: string, type: ScenarioType): Promise<void> {
    const startTime = Date.now();

    try {
      this.logger.log({
        msg: 'Executing scenario',
        scenarioId: id,
        type,
      });

      switch (type) {
        case ScenarioType.success:
          await this.executeSuccessScenario();
          break;
        case ScenarioType.validation_error:
          await this.executeValidationErrorScenario();
          break;
        case ScenarioType.system_error:
          this.executeSystemErrorScenario();
          break;
        case ScenarioType.slow_request:
          await this.executeSlowRequestScenario();
          break;
        case ScenarioType.teapot:
          await this.executeTeapotScenario(id);
          break;
        default: {
          const unknownType: never = type;
          throw new Error(`Unknown scenario type: ${String(unknownType)}`);
        }
      }

      const duration = Date.now() - startTime;
      await this.scenarioRepository.update(id, {
        status: ScenarioStatus.COMPLETED,
        completedAt: new Date(),
        duration,
      });

      this.logger.log({
        msg: 'Scenario completed',
        scenarioId: id,
        type,
        duration,
      });

      this.metricsService.recordScenarioComplete(type, duration);
    } catch (error: unknown) {
      const duration = Date.now() - startTime;
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      const errorType =
        error instanceof Error ? error.constructor.name : 'UnknownError';

      this.logger.error(
        {
          msg: 'Scenario failed',
          scenarioId: id,
          type,
          duration,
          error: errorMessage,
        },
        errorStack,
      );

      Sentry.captureException(error, {
        tags: {
          scenario_type: type,
          scenario_id: id,
        },
        extra: {
          duration,
          errorType,
        },
      });

      this.metricsService.recordScenarioError(type, errorType, duration);

      await this.scenarioRepository.update(id, {
        status: ScenarioStatus.FAILED,
        completedAt: new Date(),
        duration,
        metadata: {
          error: errorMessage,
          stack: errorStack,
        },
      });
      throw error;
    }
  }

  private async executeSuccessScenario(): Promise<void> {
    this.logger.log('Executing success scenario');
    await new Promise((resolve) => setTimeout(resolve, 10));
  }

  private executeValidationErrorScenario(): Promise<void> {
    this.logger.warn('Simulating validation error');
    Sentry.addBreadcrumb({
      category: 'validation',
      message: 'Validation error scenario triggered',
      level: 'warning',
    });
    throw new BadRequestError([
      { field: 'input', message: 'Validation failed: Invalid input data' },
    ]);
  }

  private executeSystemErrorScenario(): void {
    this.logger.warn('Simulating system error');
    throw new Error('Simulated system error for observability testing');
  }

  private async executeSlowRequestScenario(): Promise<void> {
    const delay = 2000 + Math.random() * 3000;
    this.logger.log({ msg: 'Simulating slow request', delayMs: delay });
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  private async executeTeapotScenario(id: string): Promise<void> {
    this.logger.log({
      msg: 'Easter egg activated!',
      scenarioId: id,
      signal: 42,
    });
    await this.scenarioRepository.update(id, {
      metadata: { easter: true, signal: 42, message: "I'm a teapot" },
    });
  }

  private getDefaultScenarioName(type: ScenarioType): string {
    const names: Record<ScenarioType, string> = {
      [ScenarioType.success]: 'Success Test',
      [ScenarioType.validation_error]: 'Validation Error Test',
      [ScenarioType.system_error]: 'System Error Test',
      [ScenarioType.slow_request]: 'Slow Request Test',
      [ScenarioType.teapot]: "I'm a Teapot (Easter Egg)",
    };
    return names[type];
  }

  private mapToScenarioResult(scenario: Scenario): ScenarioResultDTO {
    return {
      id: scenario.id,
      name: scenario.name,
      type: scenario.type,
      status: scenario.status,
      startedAt: scenario.startedAt,
      completedAt: scenario.completedAt || undefined,
      duration: scenario.duration || undefined,
      metadata: scenario.metadata as Record<string, any>,
    };
  }
}
