# Signal Lab Frontend

Next.js frontend for Signal Lab observability playground.

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **UI**: shadcn/ui + Tailwind CSS
- **State Management**: TanStack Query
- **Forms**: React Hook Form + Zod
- **HTTP Client**: Axios

## Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3002/api/v1/core
```

## Features

- **Scenario Runner**: Run observability test scenarios
- **Run History**: View recent scenario executions with auto-refresh
- **Observability Links**: Quick access to Grafana, Prometheus, Loki, etc.

## Components

- `scenario-runner.tsx` - Form to run scenarios (React Hook Form)
- `scenario-history.tsx` - Table with scenario history (TanStack Query)
- `observability-links.tsx` - Links to monitoring tools
- `providers.tsx` - TanStack Query provider

## API Integration

The frontend communicates with the NestJS backend at `http://localhost:3002/api/v1/core`.

Endpoints:
- `POST /api/scenarios/:type/run` - Run scenario
- `GET /api/scenarios` - Get all scenarios
- `GET /api/scenarios/:id` - Get scenario by ID
