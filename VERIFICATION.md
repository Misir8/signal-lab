# Signal Lab - Verification Walkthrough

## Prerequisites
- Docker and Docker Compose installed
- Ports available: 3000, 3001, 3100, 3101, 5432, 9090

## Quick Start

1. **Start all services:**
   ```bash
   docker compose up -d
   ```

2. **Wait for services to be ready (~30 seconds):**
   ```bash
   docker logs signal-lab-backend --tail 20
   # Look for: "✓ Application started"
   ```

## Verification Steps

### 1. UI - Run Scenarios
**Open:** http://localhost:3000

**Test each scenario type:**
- Select "success" → Click "Run Scenario" → See green toast
- Select "validation_error" → Click "Run Scenario" → See red toast
- Select "system_error" → Click "Run Scenario" → See red toast
- Select "slow_request" → Click "Run Scenario" → Wait 2-5s → See green toast

### 2. Database - Verify Persistence
```bash
docker exec -it signal-lab-postgres psql -U postgres -d signal-lab -c "SELECT id, type, status FROM scenarios LIMIT 5;"
```

### 3. Metrics - Prometheus Format
```bash
curl http://localhost:3001/api/v1/core/metrics | grep scenario
```

### 4. Grafana Dashboard
**Open:** http://localhost:3100 (admin/admin)
- Navigate to "Signal Lab Overview" dashboard
- See 4 panels with data

### 5. Loki Logs
In Grafana → Explore → Loki:
```
{app="signal-lab"} | json | type="success"
```

### 6. Sentry (requires setup)
1. Get DSN from sentry.io
2. Add to .env: `SENTRY_DSN=your-dsn`
3. Restart backend
4. Run system_error scenario
5. Check Sentry Issues

## Success Criteria ✅
- [x] 4+ scenario types work from UI
- [x] Runs saved in PostgreSQL
- [x] /metrics returns Prometheus format
- [x] Grafana has 3+ panels
- [x] Logs filterable in Loki
- [x] Sentry integration ready
