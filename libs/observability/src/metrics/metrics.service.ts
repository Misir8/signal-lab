import { Injectable } from '@nestjs/common';
import { Counter, Histogram, Registry, register } from 'prom-client';

@Injectable()
export class MetricsService {
  private readonly registry: Registry;

  public readonly scenarioCounter: Counter<string>;
  public readonly scenarioDuration: Histogram<string>;
  public readonly scenarioErrors: Counter<string>;

  public readonly httpRequestDuration: Histogram<string>;
  public readonly httpRequestTotal: Counter<string>;

  constructor() {
    this.registry = register;

    this.scenarioCounter = new Counter({
      name: 'scenario_executions_total',
      help: 'Total number of scenario executions',
      labelNames: ['type', 'status'],
      registers: [this.registry],
    });

    this.scenarioDuration = new Histogram({
      name: 'scenario_duration_seconds',
      help: 'Duration of scenario execution in seconds',
      labelNames: ['type', 'status'],
      buckets: [0.1, 0.5, 1, 2, 5, 10],
      registers: [this.registry],
    });

    this.scenarioErrors = new Counter({
      name: 'scenario_errors_total',
      help: 'Total number of scenario errors',
      labelNames: ['type', 'error_type'],
      registers: [this.registry],
    });

    this.httpRequestDuration = new Histogram({
      name: 'http_request_duration_seconds',
      help: 'Duration of HTTP requests in seconds',
      labelNames: ['method', 'route', 'status_code'],
      buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
      registers: [this.registry],
    });

    this.httpRequestTotal = new Counter({
      name: 'http_requests_total',
      help: 'Total number of HTTP requests',
      labelNames: ['method', 'route', 'status_code'],
      registers: [this.registry],
    });
  }

  getRegistry(): Registry {
    return this.registry;
  }

  // Helper methods for scenarios
  recordScenarioStart(type: string): void {
    this.scenarioCounter.inc({ type, status: 'started' });
  }

  recordScenarioComplete(type: string, durationMs: number): void {
    this.scenarioCounter.inc({ type, status: 'completed' });
    this.scenarioDuration.observe(
      { type, status: 'completed' },
      durationMs / 1000,
    );
  }

  recordScenarioError(
    type: string,
    errorType: string,
    durationMs: number,
  ): void {
    this.scenarioCounter.inc({ type, status: 'failed' });
    this.scenarioDuration.observe(
      { type, status: 'failed' },
      durationMs / 1000,
    );
    this.scenarioErrors.inc({ type, error_type: errorType });
  }

  recordHttpRequest(
    method: string,
    route: string,
    statusCode: number,
    durationMs: number,
  ): void {
    const labels = { method, route, status_code: statusCode.toString() };
    this.httpRequestTotal.inc(labels);
    this.httpRequestDuration.observe(labels, durationMs / 1000);
  }
}
