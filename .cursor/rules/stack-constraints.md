# Stack Constraints

## Mandatory Stack

This project uses a **fixed technology stack**. Substituting any element requires strong justification.

### Frontend
- **Framework**: Next.js 14+ (App Router)
- **UI Library**: shadcn/ui
- **Styling**: Tailwind CSS
- **State Management**: TanStack Query (React Query)
- **Forms**: React Hook Form
- **Validation**: Zod

### Backend
- **Framework**: NestJS
- **Language**: TypeScript
- **Architecture**: Modular (controllers → services → repositories)

### Data Layer
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Migrations**: Prisma Migrate

### Observability
- **Metrics**: Prometheus
- **Logs**: Loki (structured JSON logs)
- **Dashboards**: Grafana
- **Error Tracking**: Sentry
- **APM**: NestJS built-in metrics + custom counters

### Infrastructure
- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **Requirement**: Everything must start with `docker compose up -d`

## Rules

1. **No stack substitutions** without explicit approval
2. **No additional frameworks** (e.g., no Redux if TanStack Query exists)
3. **No mixing patterns** (e.g., Pages Router + App Router)
4. **All new dependencies** must be justified in PR description
5. **Observability is mandatory** for all new features
