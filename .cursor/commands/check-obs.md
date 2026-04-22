# Command: check-obs

## Purpose
Verify that observability is properly configured for a specific feature or endpoint.

## Usage
```
@check-obs <feature-name>
```

Example:
```
@check-obs scenario
@check-obs user-authentication
```

## What It Does
1. Scans code for observability patterns
2. Checks logging completeness
3. Verifies metrics instrumentation
4. Validates error tracking
5. Confirms dashboard coverage
6. Provides actionable feedback

## Steps

### 1. Identify Feature Files

Locate the feature files:
```bash
# For NestJS modules
find apps/core/src -name "*<feature-name>*"

# For frontend components
find apps/web/src -name "*<feature-name>*"
```

### 2. Check Logging

#### Scan for Logger Usage
```bash
# Check if LoggerService is injected
grep -r "LoggerService" apps/core/src/<feature-name>/

# Check for log statements
grep -r "this.logger" apps/core/src/<feature-name>/
```

#### Verify Log Patterns
Look for:
- ✅ Entry point logging: `this.logger.info('Operation started', { ... })`
- ✅ Exit point logging: `this.logger.info('Operation completed', { ... })`
- ✅ Error logging: `this.logger.error('Operation failed', { ... })`
- ✅ Structured context (objects, not strings)

#### Check for Anti-Patterns
```bash
# String concatenation (bad)
grep -r "this.logger.*+" apps/core/src/<feature-name>/

# console.log (bad)
grep -r "console.log" apps/core/src/<feature-name>/

# Sensitive data patterns
grep -r "password\|token\|secret" apps/core/src/<feature-name>/ | grep logger
```

### 3. Check Metrics

#### Scan for Metrics Usage
```bash
# Check if MetricsService is injected
grep -r "MetricsService" apps/core/src/<feature-name>/

# Check for metric calls
grep -r "this.metrics\|this.metricsService" apps/core/src/<feature-name>/
```

#### Verify Metric Types
Look for:
- ✅ Counter: `incrementCounter('operation_total', { ... })`
- ✅ Histogram: `recordHistogram('operation_duration_ms', duration, { ... })`
- ✅ Gauge (if applicable): `setGauge('active_operations', count, { ... })`

#### Check Metric Naming
```bash
# Find all metric names
grep -r "incrementCounter\|recordHistogram\|setGauge" apps/core/src/<feature-name>/ | \
  sed -E "s/.*'([^']+)'.*/\1/" | sort -u
```

Verify naming convention: `<namespace>_<metric>_<unit>`

#### Check Label Cardinality
```bash
# Find metric labels
grep -r "incrementCounter\|recordHistogram" apps/core/src/<feature-name>/ -A 1
```

Verify:
- ❌ No userId, timestamp, or UUID in labels
- ✅ Only categorical labels (type, status, method)

### 4. Check Error Tracking

#### Scan for Sentry Usage
```bash
# Check for Sentry imports
grep -r "import.*Sentry" apps/core/src/<feature-name>/

# Check for Sentry calls
grep -r "Sentry.captureException" apps/core/src/<feature-name>/
```

#### Verify Error Handling
Look for:
- ✅ Try-catch blocks with Sentry
- ✅ Tags included: `{ tags: { feature, operation } }`
- ✅ Extra context: `{ extra: { params, userId } }`
- ❌ Expected errors (4xx) NOT sent to Sentry

#### Check Error Propagation
```bash
# Find catch blocks
grep -r "catch.*error" apps/core/src/<feature-name>/ -A 5
```

Verify:
- ✅ Errors are logged
- ✅ Errors are re-thrown or wrapped
- ❌ No silent failures (empty catch blocks)

### 5. Check Dashboard Coverage

#### List Metrics for Feature
```bash
# Get unique metric names
grep -r "incrementCounter\|recordHistogram" apps/core/src/<feature-name>/ | \
  sed -E "s/.*'([^']+)'.*/\1/" | sort -u
```

#### Check Grafana Dashboard
```bash
# Search for metrics in dashboard
cat observability/grafana/dashboards/*.json | jq '.panels[].targets[].expr' | \
  grep -i "<feature-name>"
```

#### Verify Required Panels
For each feature, dashboard should have:
- ✅ Request rate panel
- ✅ Error rate panel
- ✅ Duration (p50, p95, p99) panel
- ✅ Logs panel (Loki)

### 6. Test Observability Live

#### Trigger Feature
```bash
# Example: Run scenario
curl -X POST http://localhost:3001/api/v1/core/api/scenarios/success/run
```

#### Check Logs in Loki
```bash
# Query logs
curl -G http://localhost:3100/loki/api/v1/query \
  --data-urlencode 'query={app="signal-lab"} |= "<feature-name>"' \
  --data-urlencode 'limit=10' | jq '.data.result[].values'
```

Verify:
- ✅ Logs appear
- ✅ Logs are structured JSON
- ✅ Logs have context

#### Check Metrics in Prometheus
```bash
# Query metrics
curl -G http://localhost:9090/api/v1/query \
  --data-urlencode 'query=<metric_name>' | jq '.data.result'
```

Verify:
- ✅ Metrics appear
- ✅ Metrics have correct labels
- ✅ Metrics increment

#### Check Dashboard in Grafana
1. Open http://localhost:3100
2. Navigate to dashboard
3. Verify panels show data
4. Check time range includes recent activity

### 7. Generate Report

Create a checklist report:

```markdown
# Observability Check: <feature-name>

## Logging
- [ ] LoggerService injected
- [ ] Entry point logged
- [ ] Exit point logged
- [ ] Errors logged with context
- [ ] Structured logging (objects)
- [ ] No console.log
- [ ] No sensitive data in logs

## Metrics
- [ ] MetricsService injected
- [ ] Counter for operation rate
- [ ] Histogram for duration
- [ ] Metric naming follows convention
- [ ] Labels are low-cardinality
- [ ] Metrics tested in Prometheus

## Error Tracking
- [ ] Sentry imported
- [ ] Exceptions captured
- [ ] Tags included
- [ ] Extra context included
- [ ] Expected errors NOT sent to Sentry
- [ ] Errors re-thrown or handled

## Dashboard
- [ ] Request rate panel exists
- [ ] Error rate panel exists
- [ ] Duration panel exists
- [ ] Logs panel exists
- [ ] Panels show data

## Testing
- [ ] Feature triggered successfully
- [ ] Logs appear in Loki
- [ ] Metrics appear in Prometheus
- [ ] Dashboard updates in real-time
- [ ] Errors appear in Sentry (if triggered)

## Issues Found
- Issue 1: ...
- Issue 2: ...

## Recommendations
- Recommendation 1: ...
- Recommendation 2: ...
```

## Automated Checks

### Script: check-observability.sh
```bash
#!/bin/bash

FEATURE=$1

if [ -z "$FEATURE" ]; then
  echo "Usage: ./check-observability.sh <feature-name>"
  exit 1
fi

echo "=== Checking Observability for: $FEATURE ==="

# Check logging
echo -e "\n--- Logging ---"
LOGGER_COUNT=$(grep -r "LoggerService" apps/core/src/*$FEATURE* 2>/dev/null | wc -l)
LOG_CALLS=$(grep -r "this.logger" apps/core/src/*$FEATURE* 2>/dev/null | wc -l)
CONSOLE_LOGS=$(grep -r "console.log" apps/core/src/*$FEATURE* 2>/dev/null | wc -l)

echo "LoggerService injections: $LOGGER_COUNT"
echo "Logger calls: $LOG_CALLS"
echo "console.log calls: $CONSOLE_LOGS (should be 0)"

# Check metrics
echo -e "\n--- Metrics ---"
METRICS_COUNT=$(grep -r "MetricsService" apps/core/src/*$FEATURE* 2>/dev/null | wc -l)
COUNTER_CALLS=$(grep -r "incrementCounter" apps/core/src/*$FEATURE* 2>/dev/null | wc -l)
HISTOGRAM_CALLS=$(grep -r "recordHistogram" apps/core/src/*$FEATURE* 2>/dev/null | wc -l)

echo "MetricsService injections: $METRICS_COUNT"
echo "Counter calls: $COUNTER_CALLS"
echo "Histogram calls: $HISTOGRAM_CALLS"

# Check error tracking
echo -e "\n--- Error Tracking ---"
SENTRY_IMPORTS=$(grep -r "import.*Sentry" apps/core/src/*$FEATURE* 2>/dev/null | wc -l)
SENTRY_CALLS=$(grep -r "Sentry.captureException" apps/core/src/*$FEATURE* 2>/dev/null | wc -l)

echo "Sentry imports: $SENTRY_IMPORTS"
echo "Sentry.captureException calls: $SENTRY_CALLS"

# Summary
echo -e "\n--- Summary ---"
ISSUES=0

if [ $LOGGER_COUNT -eq 0 ]; then
  echo "❌ LoggerService not injected"
  ISSUES=$((ISSUES+1))
else
  echo "✅ LoggerService injected"
fi

if [ $LOG_CALLS -lt 3 ]; then
  echo "⚠️  Few log calls (expected: entry, exit, error)"
  ISSUES=$((ISSUES+1))
else
  echo "✅ Logging present"
fi

if [ $CONSOLE_LOGS -gt 0 ]; then
  echo "❌ console.log found (use LoggerService)"
  ISSUES=$((ISSUES+1))
else
  echo "✅ No console.log"
fi

if [ $METRICS_COUNT -eq 0 ]; then
  echo "❌ MetricsService not injected"
  ISSUES=$((ISSUES+1))
else
  echo "✅ MetricsService injected"
fi

if [ $COUNTER_CALLS -eq 0 ]; then
  echo "❌ No counter metrics"
  ISSUES=$((ISSUES+1))
else
  echo "✅ Counter metrics present"
fi

if [ $HISTOGRAM_CALLS -eq 0 ]; then
  echo "❌ No histogram metrics"
  ISSUES=$((ISSUES+1))
else
  echo "✅ Histogram metrics present"
fi

if [ $SENTRY_CALLS -eq 0 ]; then
  echo "⚠️  No Sentry error tracking"
  ISSUES=$((ISSUES+1))
else
  echo "✅ Sentry error tracking present"
fi

echo -e "\n--- Result ---"
if [ $ISSUES -eq 0 ]; then
  echo "✅ All checks passed!"
  exit 0
else
  echo "❌ Found $ISSUES issue(s)"
  exit 1
fi
```

## Quick Check Commands

```bash
# Check specific file
@check-obs apps/core/src/scenarios/services/scenario.service.ts

# Check entire module
@check-obs apps/core/src/scenarios/

# Check with automated script
./scripts/check-observability.sh scenario
```

## Common Issues & Fixes

### Issue: No Logging
**Fix:**
```typescript
// Add LoggerService injection
constructor(
  private readonly logger: LoggerService,
) {}

// Add logging
this.logger.info('Operation started', { operation: 'myOp' });
```

### Issue: No Metrics
**Fix:**
```typescript
// Add MetricsService injection
constructor(
  private readonly metrics: MetricsService,
) {}

// Add metrics
this.metrics.incrementCounter('operation_total', { operation: 'myOp' });
```

### Issue: No Error Tracking
**Fix:**
```typescript
// Add Sentry import
import * as Sentry from '@sentry/nestjs';

// Add error capture
catch (error) {
  Sentry.captureException(error, {
    tags: { feature: 'myFeature' },
  });
  throw error;
}
```

### Issue: Missing Dashboard
**Fix:**
1. Open `observability/grafana/dashboards/signal-lab-overview.json`
2. Add panel for new metrics
3. Restart Grafana: `docker compose restart grafana`

## Checklist
- [ ] Logging: entry, exit, error
- [ ] Metrics: counter, histogram
- [ ] Error tracking: Sentry
- [ ] Dashboard: panels exist
- [ ] Testing: live verification
- [ ] No console.log
- [ ] No sensitive data
- [ ] Low-cardinality labels

## Related
- `.cursor/skills/observability-skill.md` - How to add observability
- `.cursor/skills/observability-review-skill.md` - Detailed review process
- `.cursor/rules/observability-guardrails.md` - Observability requirements
- `.cursor/commands/debug-observability.md` - Debug observability issues
