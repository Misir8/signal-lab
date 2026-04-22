# Error Handling

## Philosophy

Errors are not exceptional—they're expected. Handle them gracefully, log them properly, and provide actionable feedback.

## Backend Error Handling

### 1. Custom Error Classes

Use domain-specific error classes from `@libs/exceptions`:

```typescript
import {
  BadRequestError,
  NotFoundError,
  InternalError,
  UnauthorizedError,
  ForbiddenError,
  ConflictError,
  UnprocessableEntityError,
} from '@libs/exceptions';

// ✅ GOOD: Specific error types
if (!scenario) {
  throw new NotFoundError('Scenario not found');
}

if (scenario.status === 'running') {
  throw new ConflictError('Scenario is already running');
}

// ❌ BAD: Generic Error
if (!scenario) {
  throw new Error('Not found');
}
```

### 2. Error Mapping

| HTTP Status | Error Class | Use Case |
|------------|-------------|----------|
| 400 | BadRequestError | Invalid input, validation failed |
| 401 | UnauthorizedError | Missing or invalid authentication |
| 403 | ForbiddenError | Authenticated but not authorized |
| 404 | NotFoundError | Resource doesn't exist |
| 409 | ConflictError | Resource conflict (duplicate, state mismatch) |
| 422 | UnprocessableEntityError | Valid syntax but semantic error |
| 500 | InternalError | Unexpected server error |

### 3. Service Layer Pattern

```typescript
@Injectable()
export class ScenarioService {
  constructor(
    private readonly repository: ScenarioRepository,
    private readonly logger: LoggerService,
  ) {}

  async runScenario(type: ScenarioType): Promise<Scenario> {
    const start = Date.now();

    try {
      this.logger.info('Scenario started', { type });

      // Validation
      if (!this.isValidType(type)) {
        throw new BadRequestError(`Invalid scenario type: ${type}`);
      }

      // Business logic
      const scenario = await this.repository.create({ type });
      const result = await this.executeScenario(scenario);

      // Success logging
      const duration = Date.now() - start;
      this.logger.info('Scenario completed', { 
        scenarioId: scenario.id, 
        type, 
        duration 
      });

      return result;

    } catch (error) {
      // Error logging
      const duration = Date.now() - start;
      this.logger.error('Scenario failed', {
        type,
        duration,
        error: error.message,
        stack: error.stack,
      });

      // Sentry for unexpected errors
      if (!(error instanceof BadRequestError)) {
        Sentry.captureException(error, {
          tags: { feature: 'scenarios', type },
          extra: { duration },
        });
      }

      // Re-throw domain errors, wrap unexpected errors
      if (error instanceof BadRequestError || 
          error instanceof NotFoundError ||
          error instanceof ConflictError) {
        throw error;
      }

      throw new InternalError('Scenario execution failed');
    }
  }
}
```

### 4. Controller Layer Pattern

```typescript
@Controller('api/scenarios')
export class ScenarioController {
  constructor(private readonly service: ScenarioService) {}

  @Post(':type/run')
  @HttpCode(202) // Accepted
  async runScenario(@Param('type') type: ScenarioType) {
    try {
      const scenario = await this.service.runScenario(type);
      return {
        id: scenario.id,
        status: scenario.status,
        message: 'Scenario started successfully',
      };
    } catch (error) {
      // NestJS exception filter handles this
      throw error;
    }
  }

  @Get(':id')
  async getScenario(@Param('id') id: string) {
    const scenario = await this.service.findById(id);
    
    if (!scenario) {
      throw new NotFoundError(`Scenario ${id} not found`);
    }

    return scenario;
  }
}
```

### 5. Validation Errors

```typescript
import { z } from 'zod';

const createScenarioSchema = z.object({
  name: z.string().min(3).max(100),
  type: z.enum(['success', 'validation_error', 'system_error']),
});

async createScenario(data: unknown) {
  try {
    const validated = createScenarioSchema.parse(data);
    return this.repository.create(validated);
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new BadRequestError(
        'Validation failed: ' + error.errors.map(e => e.message).join(', ')
      );
    }
    throw error;
  }
}
```

### 6. Database Errors

```typescript
import { Prisma } from '@prisma/client';

async create(data: CreateScenarioDto): Promise<Scenario> {
  try {
    return await this.prisma.scenario.create({ data });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      // Unique constraint violation
      if (error.code === 'P2002') {
        throw new ConflictError('Scenario with this name already exists');
      }
      
      // Foreign key constraint violation
      if (error.code === 'P2003') {
        throw new BadRequestError('Invalid reference');
      }

      // Record not found
      if (error.code === 'P2025') {
        throw new NotFoundError('Scenario not found');
      }
    }

    // Unexpected database error
    this.logger.error('Database error', { error });
    throw new InternalError('Database operation failed');
  }
}
```

### 7. External API Errors

```typescript
async callExternalAPI(url: string): Promise<Data> {
  try {
    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 404) {
        throw new NotFoundError('External resource not found');
      }
      if (response.status === 429) {
        throw new TooManyRequestsError('Rate limit exceeded');
      }
      if (response.status >= 500) {
        throw new InternalError('External service unavailable');
      }
      throw new BadRequestError('External API request failed');
    }

    return response.json();

  } catch (error) {
    if (error instanceof NotFoundError || 
        error instanceof TooManyRequestsError) {
      throw error;
    }

    this.logger.error('External API call failed', { url, error });
    Sentry.captureException(error, { tags: { api: url } });
    throw new InternalError('External service error');
  }
}
```

## Frontend Error Handling

### 1. TanStack Query Error Handling

```typescript
'use client';

import { useQuery } from '@tanstack/react-query';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function ScenarioList() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['scenarios'],
    queryFn: api.getScenarios,
    retry: (failureCount, error) => {
      // Don't retry on 4xx errors
      if (error.status >= 400 && error.status < 500) {
        return false;
      }
      // Retry up to 3 times for 5xx errors
      return failureCount < 3;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  if (isLoading) {
    return <div className="animate-pulse">Loading scenarios...</div>;
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          <p className="font-semibold">Failed to load scenarios</p>
          <p className="text-sm">{error.message}</p>
          <button 
            onClick={() => refetch()}
            className="mt-2 text-sm underline"
          >
            Try again
          </button>
        </AlertDescription>
      </Alert>
    );
  }

  return <div>{/* render data */}</div>;
}
```

### 2. Mutation Error Handling

```typescript
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/components/ui/use-toast';

export function ScenarioRunner() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const mutation = useMutation({
    mutationFn: (type: string) => api.runScenario(type),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['scenarios'] });
      toast({
        title: 'Success',
        description: `Scenario ${data.id} started`,
      });
    },
    onError: (error: Error) => {
      // Parse error response
      const message = error.message || 'Failed to run scenario';
      
      toast({
        title: 'Error',
        description: message,
        variant: 'destructive',
      });

      // Log to console in development
      if (process.env.NODE_ENV === 'development') {
        console.error('Mutation error:', error);
      }
    },
  });

  return (
    <button
      onClick={() => mutation.mutate('success')}
      disabled={mutation.isPending}
    >
      {mutation.isPending ? 'Running...' : 'Run Scenario'}
    </button>
  );
}
```

### 3. Form Validation Errors

```typescript
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const formSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  type: z.enum(['success', 'validation_error', 'system_error'], {
    errorMap: () => ({ message: 'Please select a valid scenario type' }),
  }),
});

type FormData = z.infer<typeof formSchema>;

export function ScenarioForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const onSubmit = async (data: FormData) => {
    try {
      await api.createScenario(data);
    } catch (error) {
      // Server-side validation error
      if (error.status === 400) {
        setError('name', {
          type: 'server',
          message: error.message,
        });
      } else {
        // Generic error
        setError('root', {
          type: 'server',
          message: 'Failed to create scenario',
        });
      }
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('name')} />
      {errors.name && <p className="text-red-500">{errors.name.message}</p>}
      
      {errors.root && (
        <Alert variant="destructive">
          <AlertDescription>{errors.root.message}</AlertDescription>
        </Alert>
      )}
      
      <button type="submit">Create</button>
    </form>
  );
}
```

### 4. Error Boundaries

```typescript
'use client';

import { Component, ReactNode } from 'react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: any) {
    console.error('Error boundary caught:', error, errorInfo);
    
    // Send to error tracking
    if (typeof window !== 'undefined') {
      // Sentry or other error tracking
    }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <Alert variant="destructive">
          <AlertDescription>
            <p className="font-semibold">Something went wrong</p>
            <p className="text-sm">{this.state.error?.message}</p>
            <button
              onClick={() => this.setState({ hasError: false })}
              className="mt-2 text-sm underline"
            >
              Try again
            </button>
          </AlertDescription>
        </Alert>
      );
    }

    return this.props.children;
  }
}

// Usage in layout
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      {children}
    </ErrorBoundary>
  );
}
```

## Observability Integration

### 1. Error Logging

```typescript
// Backend
this.logger.error('Operation failed', {
  operation: 'runScenario',
  scenarioId,
  error: error.message,
  stack: error.stack,
});

// Frontend (development only)
if (process.env.NODE_ENV === 'development') {
  console.error('Error:', error);
}
```

### 2. Error Metrics

```typescript
// Backend
this.metricsService.incrementCounter('scenario_errors_total', {
  type: scenario.type,
  error_type: error.constructor.name,
});
```

### 3. Sentry Integration

```typescript
// Backend
Sentry.captureException(error, {
  tags: {
    feature: 'scenarios',
    type: scenario.type,
  },
  extra: {
    scenarioId: scenario.id,
    duration,
  },
  level: 'error',
});

// Frontend (if configured)
Sentry.captureException(error, {
  tags: { component: 'ScenarioRunner' },
});
```

## Checklist

Before merging:
- [ ] All errors use custom error classes (backend)
- [ ] Errors are logged with context
- [ ] Unexpected errors sent to Sentry
- [ ] Error metrics recorded
- [ ] Frontend shows user-friendly error messages
- [ ] Loading and error states handled in UI
- [ ] Retry logic for transient failures
- [ ] No silent failures (catch without handling)

## Anti-Patterns

### ❌ Don't Do This
```typescript
// Silent failure
try {
  await operation();
} catch (e) {
  // nothing
}

// Generic errors
throw new Error('Something went wrong');

// No error handling
const data = await api.get(); // What if it fails?

// Exposing internal errors to users
return { error: error.stack }; // Security risk
```

### ✅ Do This Instead
```typescript
// Proper error handling
try {
  await operation();
} catch (error) {
  this.logger.error('Operation failed', { error });
  Sentry.captureException(error);
  throw new InternalError('Operation failed');
}

// Specific errors
throw new NotFoundError('Scenario not found');

// Handle errors
try {
  const data = await api.get();
} catch (error) {
  toast({ title: 'Error', description: error.message });
}

// User-friendly messages
return { error: 'Failed to load scenarios. Please try again.' };
```
