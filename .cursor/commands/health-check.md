# Command: health-check

## Purpose
Check the health status of the entire Docker stack and all services.

## Usage
```
@health-check
```

## What It Does
1. Checks all Docker containers are running
2. Verifies service health endpoints
3. Tests database connectivity
4. Validates observability stack
5. Checks network connectivity
6. Provides actionable recommendations

## Steps

### 1. Check Docker Containers

```bash
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

Expected containers:
- `signal-lab-backend` - Backend API (port 3001)
- `signal-lab-frontend` - Frontend app (port 3000)
- `signal-lab-postgres` - PostgreSQL database (port 5432)
- `signal-lab-prometheus` - Metrics collection (port 9090)
- `signal-lab-loki` - Log aggregation (port 3101)
- `signal-lab-grafana` - Dashboards (port 3100)

**Check:**
- [ ] All containers are "Up"
- [ ] No containers are "Restarting"
- [ ] Ports are correctly mapped

### 2. Check Backend Health

```bash
# Health endpoint
curl -s http://localhost:3001/api/v1/core/health | jq .

# Expected: {"status":"ok"}
```

```bash
# Metrics endpoint
curl -s http://localhost:3001/api/v1/core/metrics | head -10

# Expected: Prometheus format metrics
```

```bash
# API docs
curl -s http://localhost:3001/api/v1/core/docs | head -5

# Expected: HTML with Swagger UI
```

**Check:**
- [ ] Health endpoint returns 200
- [ ] Metrics endpoint returns Prometheus format
- [ ] API docs accessible
- [ ] No errors in backend logs

### 3. Check Frontend Health

```bash
# Frontend homepage
curl -s http://localhost:3000 | head -10

# Expected: HTML with Next.js app
```

```bash
# Check frontend can reach backend
curl -s http://localhost:3000/api/scenarios | jq .

# Expected: Array of scenarios or empty array
```

**Check:**
- [ ] Frontend loads
- [ ] Frontend can reach backend API
- [ ] No errors in frontend logs

### 4. Check Database Health

```bash
# PostgreSQL connection
docker exec signal-lab-postgres pg_isready -U postgres

# Expected: postgres:5432 - accepting connections
```

```bash
# Database exists
docker exec signal-lab-postgres psql -U postgres -c "\l" | grep signal-lab

# Expected: signal-lab database listed
```

```bash
# Check tables
docker exec signal-lab-postgres psql -U postgres -d signal-lab -c "\dt"

# Expected: scenarios table and _prisma_migrations
```

```bash
# Count records
docker exec signal-lab-postgres psql -U postgres -d signal-lab -c "SELECT COUNT(*) FROM scenarios;"

# Expected: Number of scenarios
```

**Check:**
- [ ] PostgreSQL is accepting connections
- [ ] Database exists
- [ ] Tables exist
- [ ] Migrations applied

### 5. Check Prometheus Health

```bash
# Prometheus health
curl -s http://localhost:9090/-/healthy

# Expected: Prometheus is Healthy.
```

```bash
# Check targets
curl -s http://localhost:9090/api/v1/targets | jq '.data.activeTargets[] | {job: .labels.job, health: .health, lastError: .lastError}'

# Expected: All targets "up"
```

```bash
# Query test metric
curl -s -G http://localhost:9090/api/v1/query \
  --data-urlencode 'query=up' | jq '.data.result[] | {job: .metric.job, value: .value[1]}'

# Expected: All jobs with value "1"
```

**Check:**
- [ ] Prometheus is healthy
- [ ] All targets are "up"
- [ ] Metrics are being scraped
- [ ] No scrape errors

### 6. Check Loki Health

```bash
# Loki readiness
curl -s http://localhost:3101/ready

# Expected: ready
```

```bash
# Query logs
curl -s -G http://localhost:3101/loki/api/v1/query \
  --data-urlencode 'query={app="signal-lab"}' \
  --data-urlencode 'limit=5' | jq '.data.result | length'

# Expected: Number > 0 (logs exist)
```

**Check:**
- [ ] Loki is ready
- [ ] Logs are being ingested
- [ ] Queries return results

### 7. Check Grafana Health

```bash
# Grafana health
curl -s http://localhost:3100/api/health | jq .

# Expected: {"database":"ok","version":"..."}
```

```bash
# Check data sources
curl -s -u admin:admin http://localhost:3100/api/datasources | jq '.[] | {name: .name, type: .type, url: .url}'

# Expected: Prometheus and Loki data sources
```

```bash
# Test Prometheus data source
curl -s -u admin:admin http://localhost:3100/api/datasources/proxy/1/api/v1/query?query=up | jq '.status'

# Expected: "success"
```

**Check:**
- [ ] Grafana is healthy
- [ ] Data sources configured
- [ ] Data sources can connect
- [ ] Dashboards exist

### 8. Check Network Connectivity

```bash
# Backend can reach database
docker exec signal-lab-backend nc -zv postgres 5432

# Expected: postgres (172.x.x.x:5432) open
```

```bash
# Prometheus can reach backend
docker exec signal-lab-prometheus wget -q -O- http://signal-lab-backend:3001/api/v1/core/metrics | head -5

# Expected: Prometheus format metrics
```

```bash
# Grafana can reach Prometheus
docker exec signal-lab-grafana wget -q -O- http://prometheus:9090/-/healthy

# Expected: Prometheus is Healthy.
```

```bash
# Grafana can reach Loki
docker exec signal-lab-grafana wget -q -O- http://loki:3101/ready

# Expected: ready
```

**Check:**
- [ ] Backend → Database connectivity
- [ ] Prometheus → Backend connectivity
- [ ] Grafana → Prometheus connectivity
- [ ] Grafana → Loki connectivity

### 9. Check Logs for Errors

```bash
# Backend logs
docker logs signal-lab-backend --tail 50 | grep -i "error\|exception\|failed"

# Frontend logs
docker logs signal-lab-frontend --tail 50 | grep -i "error\|exception\|failed"

# Database logs
docker logs signal-lab-postgres --tail 50 | grep -i "error\|fatal"

# Prometheus logs
docker logs signal-lab-prometheus --tail 50 | grep -i "error\|failed"

# Loki logs
docker logs signal-lab-loki --tail 50 | grep -i "error\|failed"

# Grafana logs
docker logs signal-lab-grafana --tail 50 | grep -i "error\|failed"
```

**Check:**
- [ ] No critical errors in logs
- [ ] No repeated error patterns
- [ ] No connection failures

### 10. Run End-to-End Test

```bash
# Create a scenario
RESPONSE=$(curl -s -X POST http://localhost:3001/api/v1/core/api/scenarios/success/run)
SCENARIO_ID=$(echo $RESPONSE | jq -r '.id')

echo "Created scenario: $SCENARIO_ID"

# Wait for completion
sleep 2

# Fetch scenario
curl -s http://localhost:3001/api/v1/core/api/scenarios | jq ".[] | select(.id==\"$SCENARIO_ID\")"

# Check logs in Loki
curl -s -G http://localhost:3101/loki/api/v1/query \
  --data-urlencode "query={app=\"signal-lab\"} |= \"$SCENARIO_ID\"" \
  --data-urlencode 'limit=5' | jq '.data.result[].values'

# Check metrics in Prometheus
curl -s -G http://localhost:9090/api/v1/query \
  --data-urlencode 'query=scenario_runs_total{type="success"}' | jq '.data.result[].value'
```

**Check:**
- [ ] Scenario created successfully
- [ ] Scenario saved to database
- [ ] Logs appear in Loki
- [ ] Metrics appear in Prometheus

## Automated Health Check Script

```bash
#!/bin/bash

echo "=== Signal Lab Health Check ==="
echo "Started at: $(date)"
echo ""

ISSUES=0

# 1. Check containers
echo "--- Docker Containers ---"
RUNNING=$(docker ps --filter "name=signal-lab" --format "{{.Names}}" | wc -l)
EXPECTED=6

if [ $RUNNING -eq $EXPECTED ]; then
  echo "✅ All $EXPECTED containers running"
else
  echo "❌ Expected $EXPECTED containers, found $RUNNING"
  docker ps --filter "name=signal-lab" --format "table {{.Names}}\t{{.Status}}"
  ISSUES=$((ISSUES+1))
fi

# 2. Check backend
echo -e "\n--- Backend ---"
BACKEND_HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/api/v1/core/health)
if [ "$BACKEND_HEALTH" = "200" ]; then
  echo "✅ Backend health check passed"
else
  echo "❌ Backend health check failed (HTTP $BACKEND_HEALTH)"
  ISSUES=$((ISSUES+1))
fi

BACKEND_METRICS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/api/v1/core/metrics)
if [ "$BACKEND_METRICS" = "200" ]; then
  echo "✅ Backend metrics endpoint accessible"
else
  echo "❌ Backend metrics endpoint failed (HTTP $BACKEND_METRICS)"
  ISSUES=$((ISSUES+1))
fi

# 3. Check frontend
echo -e "\n--- Frontend ---"
FRONTEND_HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000)
if [ "$FRONTEND_HEALTH" = "200" ]; then
  echo "✅ Frontend accessible"
else
  echo "❌ Frontend not accessible (HTTP $FRONTEND_HEALTH)"
  ISSUES=$((ISSUES+1))
fi

# 4. Check database
echo -e "\n--- Database ---"
DB_READY=$(docker exec signal-lab-postgres pg_isready -U postgres 2>&1)
if echo "$DB_READY" | grep -q "accepting connections"; then
  echo "✅ Database accepting connections"
else
  echo "❌ Database not ready"
  ISSUES=$((ISSUES+1))
fi

# 5. Check Prometheus
echo -e "\n--- Prometheus ---"
PROM_HEALTH=$(curl -s http://localhost:9090/-/healthy)
if [ "$PROM_HEALTH" = "Prometheus is Healthy." ]; then
  echo "✅ Prometheus healthy"
else
  echo "❌ Prometheus not healthy"
  ISSUES=$((ISSUES+1))
fi

PROM_TARGETS=$(curl -s http://localhost:9090/api/v1/targets | jq -r '.data.activeTargets[] | select(.health!="up") | .labels.job' | wc -l)
if [ $PROM_TARGETS -eq 0 ]; then
  echo "✅ All Prometheus targets up"
else
  echo "⚠️  $PROM_TARGETS Prometheus target(s) down"
  ISSUES=$((ISSUES+1))
fi

# 6. Check Loki
echo -e "\n--- Loki ---"
LOKI_READY=$(curl -s http://localhost:3101/ready)
if [ "$LOKI_READY" = "ready" ]; then
  echo "✅ Loki ready"
else
  echo "❌ Loki not ready"
  ISSUES=$((ISSUES+1))
fi

# 7. Check Grafana
echo -e "\n--- Grafana ---"
GRAFANA_HEALTH=$(curl -s http://localhost:3100/api/health | jq -r '.database')
if [ "$GRAFANA_HEALTH" = "ok" ]; then
  echo "✅ Grafana healthy"
else
  echo "❌ Grafana not healthy"
  ISSUES=$((ISSUES+1))
fi

# 8. End-to-end test
echo -e "\n--- End-to-End Test ---"
E2E_RESPONSE=$(curl -s -X POST http://localhost:3001/api/v1/core/api/scenarios/success/run)
E2E_ID=$(echo $E2E_RESPONSE | jq -r '.id')

if [ "$E2E_ID" != "null" ] && [ -n "$E2E_ID" ]; then
  echo "✅ Scenario created: $E2E_ID"
  
  # Wait and check logs
  sleep 2
  LOGS_COUNT=$(curl -s -G http://localhost:3101/loki/api/v1/query \
    --data-urlencode "query={app=\"signal-lab\"} |= \"$E2E_ID\"" \
    --data-urlencode 'limit=1' | jq '.data.result | length')
  
  if [ $LOGS_COUNT -gt 0 ]; then
    echo "✅ Logs found in Loki"
  else
    echo "⚠️  No logs found in Loki"
    ISSUES=$((ISSUES+1))
  fi
else
  echo "❌ Failed to create scenario"
  ISSUES=$((ISSUES+1))
fi

# Summary
echo -e "\n=== Summary ==="
if [ $ISSUES -eq 0 ]; then
  echo "✅ All health checks passed!"
  echo "System is healthy and ready to use."
  exit 0
else
  echo "❌ Found $ISSUES issue(s)"
  echo "Please check the logs above for details."
  exit 1
fi
```

## Save and Run Script

```bash
# Save script
cat > scripts/health-check.sh << 'EOF'
# ... paste script above ...
EOF

# Make executable
chmod +x scripts/health-check.sh

# Run
./scripts/health-check.sh
```

## Quick Health Check

```bash
# One-liner health check
docker ps --filter "name=signal-lab" --format "{{.Names}}: {{.Status}}" && \
curl -s http://localhost:3001/api/v1/core/health && \
curl -s http://localhost:9090/-/healthy && \
curl -s http://localhost:3101/ready && \
echo "✅ All services healthy"
```

## Common Issues & Fixes

### Issue: Container Not Running
```bash
# Check why container stopped
docker ps -a --filter "name=signal-lab-<service>"

# Check logs
docker logs signal-lab-<service> --tail 50

# Restart container
docker compose restart <service>
```

### Issue: Port Already in Use
```bash
# Find process using port
lsof -i :3001
lsof -i :3000
lsof -i :5432

# Kill process or change port in docker-compose.yml
```

### Issue: Database Connection Failed
```bash
# Check database logs
docker logs signal-lab-postgres --tail 50

# Verify DATABASE_URL
docker exec signal-lab-backend env | grep DATABASE_URL

# Restart backend
docker compose restart backend
```

### Issue: Prometheus Target Down
```bash
# Check Prometheus config
docker exec signal-lab-prometheus cat /etc/prometheus/prometheus.yml

# Test connectivity
docker exec signal-lab-prometheus wget -O- http://signal-lab-backend:3001/api/v1/core/metrics

# Restart Prometheus
docker compose restart prometheus
```

### Issue: Grafana Can't Connect to Data Sources
```bash
# Check data source configuration
curl -s -u admin:admin http://localhost:3100/api/datasources | jq .

# Test from Grafana container
docker exec signal-lab-grafana wget -O- http://prometheus:9090/-/healthy
docker exec signal-lab-grafana wget -O- http://loki:3101/ready

# Restart Grafana
docker compose restart grafana
```

## Checklist
- [ ] All 6 containers running
- [ ] Backend health check passes
- [ ] Frontend accessible
- [ ] Database accepting connections
- [ ] Prometheus healthy and scraping
- [ ] Loki ready and ingesting logs
- [ ] Grafana healthy with data sources
- [ ] Network connectivity verified
- [ ] No critical errors in logs
- [ ] End-to-end test passes

## Related
- `.cursor/commands/dev-setup.md` - Initial setup
- `.cursor/commands/debug-observability.md` - Debug observability issues
- `docker-compose.yml` - Service configuration
