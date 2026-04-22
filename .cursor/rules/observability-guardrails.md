# Observability Guardrails

## Mandatory Requirements

Every feature MUST include observability from day one. No exceptions.

## Logging Rules

### 1. Structured Logging Only
```typescript
// ✅ GOOD
this.logger.info('Scenario started', { 
  scenarioId, 
  type, 
  userId 
});

// ❌ BAD
console.log('Scenario started: ' + scenarioId);
```

### 2. Log Levels
- **error**: Unrecoverable errors, exceptions
- **warn**: Recoverable issues, degraded performance
- **info**: Important business events (scenario started, completed)
- **debug**: Detailed diagnostic information (dev only)

### 3. Required Context
Every log must include:
- `timestamp` (automatic)
- `level` (automatic)
- `message` (human-readable)
- `context` (structured data)

### 4. Sensitive Data
Never log:
- Passwords
- API keys
- Personal identifiable information (PII)
- Credit card numbers
- Session tokens

## Metrics Rules

### 1. Counter Metrics
Use for counting events:
```typescript
this.metricsService.incrementCounter('scenario_runs_total', { 
  type: 'system_error',
  status: 'completed' 
});
```

### 2. Histogram Metrics
Use for measuring durations:
```typescript
const start = Date.now();
// ... operation
const duration = Date.now() - start;
this.metricsService.recordHistogram('scenario_duration_ms', duration, { type });
```

### 3. Gauge Metrics
Use for current values:
```typescript
this.metricsService.setGauge('active_scenarios', count);
```

### 4. Naming Convention
- Format: `<namespace>_<metric>_<unit>`
- Examples:
  - `scenario_runs_total`
  - `scenario_duration_ms`
  - `database_connections_active`
  - `http_requests_total`

### 5. Labels
- Keep cardinality low (< 100 unique combinations)
- Use meaningful labels: `type`, `status`, `method`, `endpoint`
- Avoid high-cardinality labels: `userId`, `timestamp`, `uuid`

## Error Tracking Rules

### 1. Sentry Integration
```typescript
try {
  await this.dangerousOperation();
} catch (error) {
  Sentry.captureException(error, {
    tags: { feature: 'scenarios', type },
    extra: { scenarioId, userId },
  });
  throw new InternalError('Operation failed');
}
```

### 2. Error Context
Always include:
- Feature/module name
- Operation being performed
- Relevant IDs (scenarioId, userId)
- Request context (if applicable)

### 3. Error Levels
- **fatal**: System crash, data loss
- **error**: Operation failed, user affected
- **warning**: Degraded performance, retry succeeded
- **info**: Expected errors (validation, not found)

## Dashboard Requirements

### 1. Every Feature Needs
- **RED metrics**: Rate, Errors, Duration
- **Business metrics**: Feature-specific KPIs
- **System metrics**: CPU, memory, DB connections

### 2. Grafana Panels
Minimum panels per feature:
- Request rate (requests/sec)
- Error rate (%)
- Response time (p50, p95, p99)
- Success/failure breakdown

### 3. Alerts
Define alerts for:
- Error rate > 5%
- Response time p95 > 1s
- Service down (no requests in 5min)

## Health Checks

### 1. Liveness Probe
```typescript
@Get('health')
async health() {
  return { status: 'ok' };
}
```

### 2. Readiness Probe
```typescript
@Get('health/ready')
async ready() {
  const dbOk = await this.prisma.$queryRaw`SELECT 1`;
  return { status: dbOk ? 'ok' : 'error' };
}
```

## Tracing (Future)

When implementing distributed tracing:
- Use OpenTelemetry
- Trace all external calls (DB, APIs)
- Include trace ID in logs
- Propagate context across services

## Checklist for New Features

Before merging, verify:
- [ ] Structured logs at key points
- [ ] Metrics for rate, errors, duration
- [ ] Error tracking with Sentry
- [ ] Grafana dashboard updated
- [ ] Health check includes new dependencies
- [ ] No sensitive data in logs
- [ ] Metric cardinality is low
- [ ] Alerts defined (if critical path)

## Anti-Patterns

### ❌ Don't Do This
```typescript
// No observability
async runScenario(type: string) {
  const result = await this.repository.create({ type });
  return result;
}

// String concatenation in logs
this.logger.info('User ' + userId + ' ran scenario ' + type);

// High-cardinality metrics
this.metricsService.incrementCounter('requests', { userId, timestamp });

// Swallowing errors
try {
  await operation();
} catch (e) {
  // silent failure
}
```

### ✅ Do This Instead
```typescript
// Full observability
async runScenario(type: ScenarioType): Promise<Scenario> {
  const start = Date.now();
  
  this.logger.info('Scenario started', { type });
  this.metricsService.incrementCounter('scenario_runs_total', { type });
  
  try {
    const result = await this.repository.create({ type });
    
    const duration = Date.now() - start;
    this.metricsService.recordHistogram('scenario_duration_ms', duration, { type });
    this.logger.info('Scenario completed', { type, duration, scenarioId: result.id });
    
    return result;
  } catch (error) {
    this.logger.error('Scenario failed', { type, error });
    this.metricsService.incrementCounter('scenario_errors_total', { type });
    Sentry.captureException(error, { tags: { type } });
    throw new InternalError('Scenario execution failed');
  }
}
```
