---
name: Observability Review
description: Review code for observability completeness and compliance with monitoring standards
---

# Observability Review Skill

## Purpose
Systematically review code to ensure it meets observability requirements: proper logging, metrics, error tracking, and dashboard coverage.

## When to Use
- Before merging a PR
- After implementing a new feature
- During code review
- When debugging production issues
- Preparing for production deployment

## What This Skill Does
1. Checks for required logging at key points
2. Verifies metrics are properly instrumented
3. Ensures error tracking is configured
4. Validates dashboard coverage
5. Identifies observability gaps

## Prerequisites
- Feature code is complete
- You have access to the codebase
- Grafana and Prometheus are running locally

## Review Checklist

### 1. Logging Review

#### Entry Points
```typescript
// ✅ REQUIRED: Log at function entry
async myOperation(params: Params) {
  this.logger.info('Operation started', { 
    operation: 'myOperation',
    ...params 
  });
}
```

**Check:**
- [ ] Entry point logged with operation name
- [ ] Input parameters included (sanitized)
- [ ] Log level is `info`
- [ ] Context is structured (object, not string)

#### Exit Points
```typescript
// ✅ REQUIRED: Log at function exit
this.logger.info('Operation completed', { 
  operation: 'myOperation',
  duration,
  result: { id: result.id }
});
```

**Check:**
- [ ] Exit point logged
- [ ] Duration included
- [ ] Result summary included (not full object)
- [ ] No sensitive data in logs

#### Error Points
```typescript
// ✅ REQUIRED: Log errors with context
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

**Check:**
- [ ] All catch blocks have error logging
- [ ] Error message included
- [ ] Stack trace included
- [ ] Context preserved
- [ ] Error is re-thrown or handled

#### Sensitive Data
```typescript
// ❌ BAD: Logging sensitive data
this.logger.info('User login', { 
  email: user.email,
  password: user.password  // NEVER!
});

// ✅ GOOD: Sanitized logging
this.logger.info('User login', { 
  userId: user.id,
  email: user.email.replace(/(.{2}).*(@.*)/, '$1***$2')
});
```

**Check:**
- [ ] No passwords in logs
- [ ] No API keys in logs
- [ ] No tokens in logs
- [ ] PII is sanitized or omitted

### 2. Metrics Review

#### Counter Metrics
```typescript
// ✅ REQUIRED: Count operations
this.metricsService.incrementCounter('operation_total', { 
  operation: 'myOperation',
  status: 'success' 
});
```

**Check:**
- [ ] Counter for operation rate
- [ ] Counter for success/failure
- [ ] Labels are low-cardinality
- [ ] Naming follows convention: `<namespace>_<metric>_total`

#### Histogram Metrics
```typescript
// ✅ REQUIRED: Measure duration
const start = Date.now();
// ... operation
const duration = Date.now() - start;
this.metricsService.recordHistogram('operation_duration_ms', duration, {
  operation: 'myOperation'
});
```

**Check:**
- [ ] Duration measured for all operations
- [ ] Histogram (not gauge) used for duration
- [ ] Naming follows convention: `<namespace>_<metric>_<unit>`
- [ ] Duration recorded on both success and failure

#### Gauge Metrics (if applicable)
```typescript
// ✅ OPTIONAL: Track current state
this.metricsService.setGauge('active_operations', count, {
  operation: 'myOperation'
});
```

**Check:**
- [ ] Gauge used for current values (not counters)
- [ ] Gauge updated when state changes
- [ ] Naming follows convention

#### Label Cardinality
```typescript
// ❌ BAD: High cardinality
this.metricsService.incrementCounter('requests', { 
  userId: user.id,      // Thousands of users!
  timestamp: Date.now() // Infinite values!
});

// ✅ GOOD: Low cardinality
this.metricsService.incrementCounter('requests', { 
  operation: 'myOperation',  // ~10 operations
  status: 'success'          // 2-3 statuses
});
```

**Check:**
- [ ] Labels have < 100 unique combinations
- [ ] No userId, timestamp, or UUID in labels
- [ ] Labels are categorical (type, status, method)

### 3. Error Tracking Review

#### Sentry Integration
```typescript
// ✅ REQUIRED: Capture exceptions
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
    },
    level: 'error',
  });
  throw new InternalError('Operation failed');
}
```

**Check:**
- [ ] Unexpected errors sent to Sentry
- [ ] Tags include feature and operation
- [ ] Extra context included
- [ ] Error level is appropriate
- [ ] Expected errors (validation) NOT sent to Sentry

#### Error Classification
```typescript
// ✅ GOOD: Don't send expected errors
if (!user) {
  throw new NotFoundError('User not found'); // Don't send to Sentry
}

// ✅ GOOD: Send unexpected errors
try {
  await externalAPI.call();
} catch (error) {
  Sentry.captureException(error); // Send to Sentry
  throw new InternalError('External API failed');
}
```

**Check:**
- [ ] 4xx errors NOT sent to Sentry
- [ ] 5xx errors sent to Sentry
- [ ] Business logic errors NOT sent to Sentry
- [ ] System errors sent to Sentry

### 4. Dashboard Review

#### Required Panels

**Rate Panel**
```promql
# Request rate
rate(operation_total[5m])

# By status
sum by (status) (rate(operation_total[5m]))
```

**Check:**
- [ ] Panel shows operation rate over time
- [ ] Grouped by relevant labels (status, type)
- [ ] Time range is appropriate (5m, 1h)

**Error Rate Panel**
```promql
# Error rate percentage
rate(operation_total{status="error"}[5m]) 
/ 
rate(operation_total[5m]) 
* 100
```

**Check:**
- [ ] Panel shows error rate as percentage
- [ ] Threshold alert configured (> 5%)
- [ ] Color coding (green < 1%, yellow < 5%, red > 5%)

**Duration Panel**
```promql
# p50, p95, p99
histogram_quantile(0.50, rate(operation_duration_ms_bucket[5m]))
histogram_quantile(0.95, rate(operation_duration_ms_bucket[5m]))
histogram_quantile(0.99, rate(operation_duration_ms_bucket[5m]))
```

**Check:**
- [ ] Panel shows p50, p95, p99
- [ ] Multiple percentiles visible
- [ ] Threshold alert configured (p95 > 1s)

**Logs Panel (Loki)**
```logql
{app="signal-lab"} |= "myOperation"
```

**Check:**
- [ ] Panel shows relevant logs
- [ ] Filters by operation or feature
- [ ] Linked to metrics panels

### 5. Code Pattern Review

#### Service Layer
```typescript
@Injectable()
export class MyService {
  constructor(
    private readonly repository: MyRepository,
    private readonly logger: LoggerService,
    private readonly metrics: MetricsService,
  ) {}

  async myOperation(params: Params): Promise<Result> {
    const start = Date.now();
    
    this.logger.info('Operation started', { operation: 'myOperation', params });
    this.metrics.incrementCounter('operation_total', { operation: 'myOperation', status: 'started' });
    
    try {
      const result = await this.repository.execute(params);
      
      const duration = Date.now() - start;
      this.logger.info('Operation completed', { operation: 'myOperation', duration });
      this.metrics.incrementCounter('operation_total', { operation: 'myOperation', status: 'success' });
      this.metrics.recordHistogram('operation_duration_ms', duration, { operation: 'myOperation' });
      
      return result;
    } catch (error) {
      const duration = Date.now() - start;
      
      this.logger.error('Operation failed', { operation: 'myOperation', error, duration });
      this.metrics.incrementCounter('operation_total', { operation: 'myOperation', status: 'error' });
      this.metrics.recordHistogram('operation_duration_ms', duration, { operation: 'myOperation', status: 'error' });
      
      Sentry.captureException(error, {
        tags: { feature: 'myFeature', operation: 'myOperation' },
        extra: { params, duration },
      });
      
      throw new InternalError('Operation failed');
    }
  }
}
```

**Check:**
- [ ] LoggerService injected
- [ ] MetricsService injected
- [ ] Entry logging present
- [ ] Exit logging present
- [ ] Error logging present
- [ ] Counter metrics present
- [ ] Histogram metrics present
- [ ] Sentry integration present
- [ ] Duration measured
- [ ] Errors re-thrown

### 6. Integration Review

#### Verify Locally

**Check Logs in Loki**
```bash
# Open Loki
open http://localhost:3100

# Query logs
{app="signal-lab"} |= "myOperation"
```

**Check:**
- [ ] Logs appear in Loki
- [ ] Logs are structured (JSON)
- [ ] Logs have correct level
- [ ] Logs have context

**Check Metrics in Prometheus**
```bash
# Open Prometheus
open http://localhost:9090

# Query metrics
operation_total
operation_duration_ms
```

**Check:**
- [ ] Metrics appear in Prometheus
- [ ] Metrics have correct labels
- [ ] Metrics increment correctly
- [ ] Histogram buckets configured

**Check Dashboard in Grafana**
```bash
# Open Grafana
open http://localhost:3100

# Navigate to dashboard
```

**Check:**
- [ ] Dashboard shows data
- [ ] Panels update in real-time
- [ ] Queries return results
- [ ] No "No data" errors

**Check Sentry**
```bash
# Trigger error scenario
curl -X POST http://localhost:3001/api/v1/core/api/scenarios/system_error/run

# Check Sentry dashboard
open https://sentry.io
```

**Check:**
- [ ] Error appears in Sentry
- [ ] Tags are correct
- [ ] Extra context included
- [ ] Stack trace visible

## Review Workflow

### Step 1: Identify Scope
- What feature/endpoint are you reviewing?
- What are the critical operations?
- What can fail?

### Step 2: Check Code
- Review service layer for logging
- Review service layer for metrics
- Review error handling for Sentry
- Check for sensitive data in logs

### Step 3: Test Locally
- Run the operation
- Check Loki for logs
- Check Prometheus for metrics
- Check Grafana dashboard
- Trigger error and check Sentry

### Step 4: Document Gaps
- List missing logging
- List missing metrics
- List missing error tracking
- List missing dashboard panels

### Step 5: Fix Gaps
- Add missing observability
- Update dashboard
- Test again

## Common Issues

### Missing Observability
```typescript
// ❌ BAD: No observability
async myOperation(params: Params) {
  const result = await this.repository.execute(params);
  return result;
}
```

**Fix:**
- Add entry logging
- Add exit logging
- Add error logging
- Add counter metrics
- Add histogram metrics
- Add Sentry integration

### Incomplete Error Handling
```typescript
// ❌ BAD: Silent failure
try {
  await operation();
} catch (error) {
  // Nothing
}
```

**Fix:**
- Log error with context
- Record error metric
- Send to Sentry
- Re-throw or handle gracefully

### High-Cardinality Metrics
```typescript
// ❌ BAD: Too many label combinations
this.metrics.incrementCounter('requests', { 
  userId: user.id,
  path: req.path,
  timestamp: Date.now()
});
```

**Fix:**
- Remove userId from labels
- Use route pattern instead of full path
- Remove timestamp from labels

### Missing Dashboard
```typescript
// ✅ Code has metrics
this.metrics.incrementCounter('new_operation_total');
```

**Fix:**
- Add panel to Grafana dashboard
- Configure queries
- Set up alerts

## Checklist Summary

Before approving PR:
- [ ] Entry point logged
- [ ] Exit point logged
- [ ] Errors logged with context
- [ ] Counter metrics for rate
- [ ] Histogram metrics for duration
- [ ] Sentry captures exceptions
- [ ] No sensitive data in logs
- [ ] Metric labels are low-cardinality
- [ ] Grafana dashboard updated
- [ ] Tested locally (logs, metrics, dashboard)
- [ ] No silent failures
- [ ] Errors re-thrown or handled

## Related Files
- `.cursor/rules/observability-guardrails.md` - Observability rules
- `.cursor/skills/observability-skill.md` - How to add observability
- `libs/observability/` - Observability utilities
- `observability/grafana/` - Grafana dashboards
