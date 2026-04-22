# Observability Skill

## Purpose
Add comprehensive observability (logs, metrics, error tracking) to any feature or endpoint.

## When to Use
- Adding a new API endpoint
- Implementing a new business feature
- Debugging production issues
- Improving monitoring coverage

## What This Skill Does
1. Adds structured logging at key points
2. Implements metrics (counters, histograms, gauges)
3. Integrates Sentry error tracking
4. Updates Grafana dashboards
5. Ensures compliance with observability guardrails

## Prerequisites
- Feature code is already written
- You know the key operations to instrument
- You have access to `LoggerService` and metrics service

## Step-by-Step Process

### Step 1: Identify Instrumentation Points
Ask yourself:
- What are the entry points? (API endpoints, event handlers)
- What are the critical operations? (DB queries, external API calls)
- What can fail? (network calls, validation, business logic)
- What takes time? (async operations, computations)

### Step 2: Add Structured Logging

#### At Entry Point
```typescript
async myOperation(params: Params) {
  this.logger.info('Operation started', { 
    operation: 'myOperation',
    ...params 
  });
  
  // ... operation logic
}
```

#### At Exit Point
```typescript
this.logger.info('Operation completed', { 
  operation: 'myOperation',
  duration,
  result: { id: result.id }
});
```

#### At Error Points
```typescript
catch (error) {
  this.logger.error('Operation failed', { 
    operation: 'myOperation',
    error: error.message,
    stack: error.stack,
    context: { ...params }
  });
  throw error;
}
```

### Step 3: Add Metrics

#### Counter: Count Events
```typescript
// Increment on operation start
this.metricsService.incrementCounter('operation_total', { 
  operation: 'myOperation',
  status: 'started' 
});

// Increment on success
this.metricsService.incrementCounter('operation_total', { 
  operation: 'myOperation',
  status: 'success' 
});

// Increment on failure
this.metricsService.incrementCounter('operation_total', { 
  operation: 'myOperation',
  status: 'error' 
});
```

#### Histogram: Measure Duration
```typescript
const start = Date.now();
try {
  // ... operation
  const duration = Date.now() - start;
  this.metricsService.recordHistogram('operation_duration_ms', duration, {
    operation: 'myOperation'
  });
} catch (error) {
  const duration = Date.now() - start;
  this.metricsService.recordHistogram('operation_duration_ms', duration, {
    operation: 'myOperation',
    status: 'error'
  });
  throw error;
}
```

#### Gauge: Track Current State
```typescript
// Update gauge with current value
this.metricsService.setGauge('active_operations', activeCount, {
  operation: 'myOperation'
});
```

### Step 4: Add Sentry Error Tracking

```typescript
try {
  await this.riskyOperation();
} catch (error) {
  Sentry.captureException(error, {
    tags: {
      feature: 'myFeature',
      operation: 'myOperation',
    },
    extra: {
      params,
      userId,
      timestamp: new Date().toISOString(),
    },
    level: 'error',
  });
  
  throw new InternalError('Operation failed', { cause: error });
}
```

### Step 5: Update Grafana Dashboard

Add panels for:
1. **Request Rate**: `rate(operation_total[5m])`
2. **Error Rate**: `rate(operation_total{status="error"}[5m]) / rate(operation_total[5m])`
3. **Duration p95**: `histogram_quantile(0.95, operation_duration_ms)`
4. **Success/Error Breakdown**: `sum by (status) (operation_total)`

### Step 6: Verify Observability

Run the operation and check:
- [ ] Logs appear in Loki (http://localhost:3100)
- [ ] Metrics appear in Prometheus (http://localhost:9090)
- [ ] Errors appear in Sentry
- [ ] Grafana dashboard shows data

## Example: Full Implementation

```typescript
@Injectable()
export class ScenarioService {
  constructor(
    private readonly repository: ScenarioRepository,
    private readonly logger: LoggerService,
    private readonly metrics: MetricsService,
  ) {}

  async runScenario(type: ScenarioType): Promise<Scenario> {
    const start = Date.now();
    const context = { type, timestamp: new Date().toISOString() };
    
    // Log entry
    this.logger.info('Scenario execution started', context);
    
    // Count start
    this.metrics.incrementCounter('scenario_runs_total', { type, status: 'started' });
    
    try {
      // Business logic
      const scenario = await this.repository.create({ type, status: 'RUNNING' });
      
      // Simulate work
      await this.executeScenario(scenario);
      
      // Update scenario
      const completed = await this.repository.update(scenario.id, { 
        status: 'COMPLETED',
        completedAt: new Date(),
        duration: Date.now() - start,
      });
      
      // Log success
      const duration = Date.now() - start;
      this.logger.info('Scenario execution completed', { 
        ...context, 
        scenarioId: completed.id,
        duration 
      });
      
      // Record metrics
      this.metrics.incrementCounter('scenario_runs_total', { type, status: 'success' });
      this.metrics.recordHistogram('scenario_duration_ms', duration, { type });
      
      return completed;
      
    } catch (error) {
      const duration = Date.now() - start;
      
      // Log error
      this.logger.error('Scenario execution failed', { 
        ...context, 
        error: error.message,
        duration 
      });
      
      // Record error metrics
      this.metrics.incrementCounter('scenario_runs_total', { type, status: 'error' });
      this.metrics.recordHistogram('scenario_duration_ms', duration, { type, status: 'error' });
      
      // Send to Sentry
      Sentry.captureException(error, {
        tags: { feature: 'scenarios', type },
        extra: { context, duration },
      });
      
      throw new InternalError('Scenario execution failed', { cause: error });
    }
  }
}
```

## Common Pitfalls

### ❌ Don't
- Log sensitive data (passwords, tokens, PII)
- Use high-cardinality labels (userId, timestamp)
- Swallow errors silently
- Log in loops (causes log spam)
- Use string concatenation in logs

### ✅ Do
- Use structured logging with context objects
- Keep metric labels low-cardinality
- Always propagate errors after logging
- Aggregate before logging in loops
- Use template literals or structured objects

## Validation Checklist

Before considering observability complete:
- [ ] Entry point logged with context
- [ ] Exit point logged with result
- [ ] Errors logged with full context
- [ ] Counter metric for operation rate
- [ ] Histogram metric for duration
- [ ] Sentry captures exceptions
- [ ] Grafana dashboard updated
- [ ] No sensitive data in logs
- [ ] Metric cardinality is low
- [ ] Tested in local environment

## Related Files
- `.cursor/rules/observability-guardrails.md` - Observability rules
- `libs/observability/` - Observability utilities
- `libs/logger/` - Logging service
- `observability/grafana/` - Grafana dashboards
