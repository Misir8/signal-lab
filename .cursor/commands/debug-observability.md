# Command: debug-observability

## Purpose
Debug observability issues (missing logs, metrics, or errors not appearing in monitoring tools).

## Usage
```
@debug-observability <issue-type>
```

Issue types:
- `logs` - Logs not appearing in Loki
- `metrics` - Metrics not appearing in Prometheus
- `errors` - Errors not appearing in Sentry
- `all` - Check all observability systems

## What It Does
1. Verifies observability services are running
2. Checks configuration
3. Tests connectivity
4. Validates data flow
5. Provides troubleshooting steps

## Steps

### 1. Check Services Status
```bash
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

Expected output:
```
NAMES                    STATUS              PORTS
signal-lab-backend       Up X minutes        0.0.0.0:3002->3002/tcp
signal-lab-frontend      Up X minutes        0.0.0.0:3000->3000/tcp
signal-lab-postgres      Up X minutes        0.0.0.0:5432->5432/tcp
signal-lab-prometheus    Up X minutes        0.0.0.0:9090->9090/tcp
signal-lab-loki          Up X minutes        0.0.0.0:3100->3100/tcp
signal-lab-grafana       Up X minutes        0.0.0.0:3001->3000/tcp
```

### 2. Debug Logs (Loki)

#### Check Loki is Running
```bash
curl http://localhost:3100/ready
# Should return: ready
```

#### Check Loki Configuration
```bash
cat observability/loki/loki-config.yml
```

Verify:
- `http_listen_port: 3100`
- Storage configuration is correct

#### Check Backend Logs
```bash
# View backend logs
docker logs signal-lab-backend --tail 50

# Check if logs are structured JSON
docker logs signal-lab-backend --tail 10 | jq .
```

#### Test Log Ingestion
```bash
# Trigger a scenario to generate logs
curl -X POST http://localhost:3002/api/v1/core/api/scenarios/system_error/run

# Query Loki for logs
curl -G http://localhost:3100/loki/api/v1/query \
  --data-urlencode 'query={job="signal-lab"}' \
  --data-urlencode 'limit=10'
```

#### Check Grafana Loki Data Source
1. Open http://localhost:3001
2. Login (admin/admin)
3. Go to Connections → Data Sources
4. Check Loki data source exists
5. Click "Test" button

### 3. Debug Metrics (Prometheus)

#### Check Prometheus is Running
```bash
curl http://localhost:9090/-/healthy
# Should return: Prometheus is Healthy.
```

#### Check Metrics Endpoint
```bash
# Check backend exposes metrics
curl http://localhost:3002/api/v1/core/metrics

# Should see Prometheus format metrics:
# scenario_runs_total{type="system_error"} 5
# scenario_duration_ms_bucket{type="system_error",le="100"} 2
```

#### Check Prometheus Configuration
```bash
cat observability/prometheus/prometheus.yml
```

Verify:
- Backend target: `signal-lab-backend:3002`
- Scrape interval configured
- Metrics path: `/api/v1/core/metrics`

#### Test Metrics Scraping
```bash
# Check Prometheus targets
curl http://localhost:9090/api/v1/targets | jq '.data.activeTargets[] | {job: .labels.job, health: .health, lastError: .lastError}'
```

#### Query Metrics
```bash
# Query specific metric
curl -G http://localhost:9090/api/v1/query \
  --data-urlencode 'query=scenario_runs_total'

# Should return data if metrics exist
```

#### Check Grafana Prometheus Data Source
1. Open http://localhost:3001
2. Go to Connections → Data Sources
3. Check Prometheus data source exists
4. Click "Test" button

### 4. Debug Errors (Sentry)

#### Check Sentry Configuration
```bash
# Check backend environment
docker exec signal-lab-backend env | grep SENTRY
```

Should see:
```
SENTRY_DSN=<your-dsn>
SENTRY_ENABLED=true
```

#### Check Sentry Initialization
```bash
# Check backend logs for Sentry initialization
docker logs signal-lab-backend | grep -i sentry
```

Should see:
```
[SentryService]: Sentry installed successfully
```

#### Test Error Tracking
```bash
# Trigger an error scenario
curl -X POST http://localhost:3002/api/v1/core/api/scenarios/system_error/run

# Check backend logs for Sentry capture
docker logs signal-lab-backend --tail 20 | grep -i "error\|sentry"
```

#### Verify in Sentry Dashboard
1. Open your Sentry project
2. Go to Issues
3. Check for recent errors
4. Verify error context includes tags and extra data

### 5. Common Issues & Fixes

#### Issue: No Logs in Loki
**Symptoms:**
- Grafana shows "No data"
- Loki query returns empty

**Fixes:**
```bash
# 1. Check Loki is receiving logs
docker logs signal-lab-loki --tail 50

# 2. Verify backend is sending structured logs
docker logs signal-lab-backend --tail 10 | jq .

# 3. Restart Loki
docker compose restart loki

# 4. Check Loki storage
docker exec signal-lab-loki ls -la /loki
```

#### Issue: No Metrics in Prometheus
**Symptoms:**
- Prometheus shows target as "down"
- Metrics endpoint returns 404

**Fixes:**
```bash
# 1. Check metrics endpoint exists
curl http://localhost:3002/api/v1/core/metrics

# 2. Check Prometheus can reach backend
docker exec signal-lab-prometheus wget -O- http://signal-lab-backend:3002/api/v1/core/metrics

# 3. Verify Prometheus config
docker exec signal-lab-prometheus cat /etc/prometheus/prometheus.yml

# 4. Restart Prometheus
docker compose restart prometheus
```

#### Issue: Errors Not in Sentry
**Symptoms:**
- Errors logged but not in Sentry
- Sentry shows "Invalid DSN"

**Fixes:**
```bash
# 1. Verify SENTRY_DSN is set
docker exec signal-lab-backend env | grep SENTRY_DSN

# 2. Check SENTRY_ENABLED is true
docker exec signal-lab-backend env | grep SENTRY_ENABLED

# 3. Test Sentry DSN
curl -X POST <your-sentry-dsn> \
  -H "Content-Type: application/json" \
  -d '{"message":"test"}'

# 4. Restart backend
docker compose restart backend
```

#### Issue: Grafana Can't Connect to Data Sources
**Symptoms:**
- Data source test fails
- "Bad Gateway" or "Connection refused"

**Fixes:**
```bash
# 1. Check all services are on same network
docker network inspect signal-lab_signal-lab-network

# 2. Verify data source URLs use container names
# Prometheus: http://prometheus:9090
# Loki: http://loki:3100

# 3. Restart Grafana
docker compose restart grafana

# 4. Re-provision data sources
docker compose down grafana
docker compose up -d grafana
```

### 6. Full System Check

Run this comprehensive check:
```bash
#!/bin/bash

echo "=== Checking Services ==="
docker ps --format "table {{.Names}}\t{{.Status}}"

echo -e "\n=== Checking Backend Health ==="
curl -s http://localhost:3002/api/v1/core/health | jq .

echo -e "\n=== Checking Metrics Endpoint ==="
curl -s http://localhost:3002/api/v1/core/metrics | head -5

echo -e "\n=== Checking Prometheus ==="
curl -s http://localhost:9090/-/healthy

echo -e "\n=== Checking Loki ==="
curl -s http://localhost:3100/ready

echo -e "\n=== Checking Grafana ==="
curl -s http://localhost:3001/api/health | jq .

echo -e "\n=== Checking Prometheus Targets ==="
curl -s http://localhost:9090/api/v1/targets | jq '.data.activeTargets[] | {job: .labels.job, health: .health}'

echo -e "\n=== Triggering Test Scenario ==="
curl -s -X POST http://localhost:3002/api/v1/core/api/scenarios/system_error/run | jq .

echo -e "\n=== Checking Recent Logs ==="
docker logs signal-lab-backend --tail 5

echo -e "\n=== Done ==="
```

## Checklist
- [ ] All Docker containers running
- [ ] Backend health check passes
- [ ] Metrics endpoint accessible
- [ ] Prometheus scraping successfully
- [ ] Loki receiving logs
- [ ] Grafana can connect to data sources
- [ ] Sentry receiving errors (if configured)
- [ ] Test scenario generates observable signals

## Related
- `.cursor/rules/observability-guardrails.md` - Observability requirements
- `.cursor/skills/observability-skill.md` - Observability patterns
- `observability/` - Configuration files
