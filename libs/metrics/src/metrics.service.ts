import { Injectable } from '@nestjs/common';
import { InjectMetric } from '@willsoto/nestjs-prometheus';
import { Counter, Histogram } from 'prom-client';

@Injectable()
export class MetricsService {
  constructor(
    @InjectMetric('scenario_runs_total')
    private readonly scenarioRunsCounter: Counter<string>,
    @InjectMetric('scenario_duration_seconds')
    private readonly scenarioDurationHistogram: Histogram<string>,
    @InjectMetric('scenario_errors_total')
    private readonly scenarioErrorsCounter: Counter<string>,
  ) {}

  recordScenarioRun(type: string, status: string): void {
    this.scenarioRunsCounter.inc({ type, status });
  }

  recordScenarioDuration(type: string, status: string, duration: number): void {
    // Convert milliseconds to seconds
    this.scenarioDurationHistogram.observe({ type, status }, duration / 1000);
  }

  recordScenarioError(type: string, errorType: string): void {
    this.scenarioErrorsCounter.inc({ type, error_type: errorType });
  }
}
