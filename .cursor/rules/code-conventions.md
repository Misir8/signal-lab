# Code Conventions

## General

- **Language**: TypeScript everywhere (no `.js` files)
- **Formatting**: Prettier (see `.prettierrc`)
- **Linting**: ESLint (see `eslint.config.mjs`)
- **Line Length**: 100 characters max
- **Quotes**: Single quotes for TS/JS, double quotes for JSX

## Naming Conventions

### Files
- **Components**: `PascalCase.tsx` (e.g., `ScenarioRunner.tsx`)
- **Utilities**: `kebab-case.ts` (e.g., `api-client.ts`)
- **Types**: `PascalCase.types.ts` (e.g., `Scenario.types.ts`)
- **Tests**: `*.spec.ts` or `*.test.ts`

### Code
- **Interfaces**: `PascalCase` with `I` prefix optional (e.g., `Scenario` or `IScenario`)
- **Types**: `PascalCase` (e.g., `ScenarioType`)
- **Enums**: `PascalCase` (e.g., `ScenarioStatus`)
- **Constants**: `UPPER_SNAKE_CASE` (e.g., `MAX_RETRIES`)
- **Functions**: `camelCase` (e.g., `runScenario`)
- **React Components**: `PascalCase` (e.g., `ScenarioRunner`)

## Project Structure

### Frontend (`apps/web/src/`)
```
app/              # Next.js App Router pages
components/       # React components
  ui/            # shadcn/ui components
lib/             # Utilities, API clients
types/           # TypeScript types
```

### Backend (`apps/core/src/`)
```
<module>/
  controllers/   # HTTP endpoints
  services/      # Business logic
  repositories/  # Data access
  dtos/          # Data Transfer Objects
  <module>.module.ts
```

### Shared Libraries (`libs/`)
```
<lib-name>/
  src/
    index.ts     # Public API
```

## NestJS Conventions

### Module Structure
```typescript
@Module({
  imports: [PrismaModule, ObservabilityModule],
  controllers: [ScenarioController],
  providers: [ScenarioService, ScenarioRepository],
  exports: [ScenarioService],
})
export class ScenarioModule {}
```

### Controller Pattern
```typescript
@Controller('api/scenarios')
export class ScenarioController {
  constructor(private readonly service: ScenarioService) {}

  @Post(':type/run')
  async run(@Param('type') type: ScenarioType) {
    return this.service.run(type);
  }
}
```

### Service Pattern
```typescript
@Injectable()
export class ScenarioService {
  constructor(
    private readonly repository: ScenarioRepository,
    private readonly logger: LoggerService,
  ) {}

  async run(type: ScenarioType): Promise<Scenario> {
    this.logger.info('Running scenario', { type });
    // business logic
  }
}
```

## React Conventions

### Component Pattern
```typescript
'use client'; // if client component

import { useState } from 'react';

interface Props {
  title: string;
  onSubmit: (data: FormData) => void;
}

export function MyComponent({ title, onSubmit }: Props) {
  const [state, setState] = useState();
  
  return <div>{title}</div>;
}
```

### Hooks Usage
- Use TanStack Query for server state
- Use React Hook Form for forms
- Use Zod for validation
- Avoid prop drilling (use composition)

## Observability Conventions

### Logging
```typescript
this.logger.info('Action started', { userId, action });
this.logger.error('Action failed', { error, context });
```

### Metrics
```typescript
this.metricsService.incrementCounter('scenario_runs_total', { type });
this.metricsService.recordHistogram('scenario_duration_ms', duration);
```

### Error Handling
```typescript
try {
  // operation
} catch (error) {
  this.logger.error('Operation failed', { error });
  Sentry.captureException(error);
  throw new InternalError('Operation failed');
}
```

## Git Conventions

### Commit Messages
```
feat: add scenario history endpoint
fix: resolve database connection timeout
docs: update API documentation
refactor: extract scenario validation logic
test: add unit tests for scenario service
chore: update dependencies
```

### Branch Names
- `feature/scenario-history`
- `fix/database-timeout`
- `docs/api-documentation`

## Testing Conventions

- **Unit tests**: `*.spec.ts` next to source file
- **E2E tests**: `apps/core/test/` directory
- **Coverage**: Aim for 80%+ on business logic
- **Mocking**: Use Jest mocks, avoid real DB in unit tests

## Documentation

- **README**: High-level overview, setup instructions
- **Code comments**: Only for complex logic, not obvious code
- **JSDoc**: For public APIs and exported functions
- **Inline docs**: For non-obvious business rules
