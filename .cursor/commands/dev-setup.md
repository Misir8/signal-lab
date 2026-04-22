# Command: dev-setup

## Purpose
Set up the development environment from scratch.

## Usage
```
@dev-setup
```

## What It Does
1. Checks prerequisites (Node.js, Docker, Yarn)
2. Installs dependencies
3. Sets up environment variables
4. Generates Prisma client
5. Starts Docker services
6. Runs database migrations
7. Verifies everything is working

## Steps

### 1. Check Prerequisites
```bash
node --version  # Should be 18+
docker --version
docker compose version
yarn --version
```

### 2. Install Dependencies
```bash
# Root dependencies
yarn install

# Frontend dependencies
cd apps/web && npm install && cd ../..
```

### 3. Setup Environment Variables
```bash
# Copy example env files
cp .env.example .env
cp apps/web/.env.local.example apps/web/.env.local

# Edit .env with your values:
# - DATABASE_URL
# - SENTRY_DSN (optional)
```

### 4. Generate Prisma Client
```bash
npx prisma generate
```

### 5. Start Docker Services
```bash
docker compose up -d
```

Wait for services to be healthy:
```bash
docker ps  # Check all containers are running
```

### 6. Run Migrations
```bash
npx prisma migrate deploy
```

### 7. Verify Setup

**Check Backend:**
```bash
curl http://localhost:3002/api/v1/core/health
# Should return: {"status":"ok"}
```

**Check Frontend:**
```bash
curl http://localhost:3000
# Should return HTML
```

**Check Prometheus:**
```bash
curl http://localhost:9090/-/healthy
# Should return: Prometheus is Healthy
```

**Check Grafana:**
```bash
curl http://localhost:3001/api/health
# Should return: {"commit":"...","database":"ok","version":"..."}
```

### 8. Open in Browser
- Frontend: http://localhost:3000
- Grafana: http://localhost:3001 (admin/admin)
- Prometheus: http://localhost:9090
- API Docs: http://localhost:3002/api/v1/core/docs

## Troubleshooting

### Port Already in Use
```bash
# Find process using port
lsof -i :3000
lsof -i :3002
lsof -i :5432

# Kill process
kill -9 <PID>
```

### Docker Issues
```bash
# Clean up everything
docker compose down -v
docker system prune -a

# Restart
docker compose up -d --build
```

### Database Connection Issues
```bash
# Check PostgreSQL logs
docker logs signal-lab-postgres

# Verify DATABASE_URL in .env matches docker-compose.yml
```

### Prisma Issues
```bash
# Regenerate client
npx prisma generate

# Reset database (WARNING: deletes all data)
npx prisma migrate reset
```

## Success Criteria
- [ ] All Docker containers running
- [ ] Backend health check returns OK
- [ ] Frontend loads in browser
- [ ] Grafana accessible
- [ ] Prometheus accessible
- [ ] API docs accessible
- [ ] No errors in docker logs
