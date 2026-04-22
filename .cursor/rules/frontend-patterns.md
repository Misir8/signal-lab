# Frontend Patterns

## Mandatory Stack

- **Framework**: Next.js 14+ (App Router only)
- **UI Components**: shadcn/ui
- **Styling**: Tailwind CSS
- **Server State**: TanStack Query (React Query)
- **Forms**: React Hook Form
- **Validation**: Zod
- **HTTP Client**: fetch (native) or axios

## Rules

### 1. No Forbidden Libraries

❌ **NEVER use these:**
- Redux, MobX, Zustand (use TanStack Query for server state)
- SWR (use TanStack Query)
- Formik (use React Hook Form)
- Yup, Joi (use Zod)
- Styled Components, Emotion (use Tailwind)
- Material-UI, Ant Design, Chakra (use shadcn/ui)
- Pages Router (use App Router)

✅ **Use these instead:**
- TanStack Query for server state
- React Hook Form for forms
- Zod for validation
- Tailwind for styling
- shadcn/ui for components

### 2. Server State with TanStack Query

#### Query Pattern
```typescript
'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function ScenarioList() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['scenarios'],
    queryFn: () => api.getScenarios(),
    staleTime: 5000, // 5 seconds
    refetchOnWindowFocus: true,
  });

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      {data?.map((scenario) => (
        <div key={scenario.id}>{scenario.name}</div>
      ))}
    </div>
  );
}
```

#### Mutation Pattern
```typescript
'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';

export function ScenarioRunner() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const mutation = useMutation({
    mutationFn: (type: string) => api.runScenario(type),
    onSuccess: () => {
      // Invalidate and refetch
      queryClient.invalidateQueries({ queryKey: ['scenarios'] });
      toast({ title: 'Success', description: 'Scenario completed' });
    },
    onError: (error) => {
      toast({ 
        title: 'Error', 
        description: error.message,
        variant: 'destructive' 
      });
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

#### Query Keys Convention
```typescript
// ✅ GOOD: Hierarchical query keys
['scenarios'] // all scenarios
['scenarios', 'list'] // scenario list
['scenarios', 'detail', id] // specific scenario
['scenarios', 'history', { type: 'success' }] // filtered scenarios

// ❌ BAD: Flat or inconsistent keys
['getScenarios']
['scenario-list']
['scenarioDetail' + id]
```

### 3. Forms with React Hook Form + Zod

```typescript
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const formSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  type: z.enum(['success', 'validation_error', 'system_error']),
});

type FormData = z.infer<typeof formSchema>;

export function ScenarioForm() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      type: 'success',
    },
  });

  const onSubmit = async (data: FormData) => {
    await api.createScenario(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" {...register('name')} />
        {errors.name && (
          <p className="text-sm text-red-500">{errors.name.message}</p>
        )}
      </div>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Creating...' : 'Create'}
      </Button>
    </form>
  );
}
```

### 4. shadcn/ui Components

#### Installation
```bash
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add input
```

#### Usage
```typescript
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export function MyComponent() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Scenarios</CardTitle>
      </CardHeader>
      <CardContent>
        <Button variant="default">Run</Button>
        <Button variant="outline">Cancel</Button>
        <Button variant="destructive">Delete</Button>
      </CardContent>
    </Card>
  );
}
```

#### Customization
Modify `components/ui/*.tsx` files directly. They're yours to customize.

### 5. Tailwind CSS

#### Utility-First Approach
```typescript
// ✅ GOOD: Tailwind utilities
<div className="flex items-center justify-between p-4 bg-white rounded-lg shadow">
  <h2 className="text-xl font-bold">Title</h2>
  <Button>Action</Button>
</div>

// ❌ BAD: Inline styles
<div style={{ display: 'flex', padding: '16px' }}>
  <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>Title</h2>
</div>

// ❌ BAD: CSS modules (not needed with Tailwind)
import styles from './Component.module.css';
<div className={styles.container}>...</div>
```

#### Responsive Design
```typescript
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
  {/* Mobile: 1 column, Tablet: 2 columns, Desktop: 3 columns */}
</div>
```

#### Custom Classes (when needed)
```typescript
// tailwind.config.ts
export default {
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#3b82f6',
          secondary: '#8b5cf6',
        },
      },
    },
  },
};

// Usage
<div className="bg-brand-primary text-white">...</div>
```

### 6. Next.js App Router

#### File Structure
```
app/
  layout.tsx          # Root layout
  page.tsx            # Home page (/)
  scenarios/
    page.tsx          # /scenarios
    [id]/
      page.tsx        # /scenarios/:id
  api/
    scenarios/
      route.ts        # API route (if needed)
```

#### Server Components (default)
```typescript
// app/scenarios/page.tsx
import { api } from '@/lib/api';

export default async function ScenariosPage() {
  // Fetch on server
  const scenarios = await api.getScenarios();

  return (
    <div>
      {scenarios.map((s) => (
        <div key={s.id}>{s.name}</div>
      ))}
    </div>
  );
}
```

#### Client Components (when needed)
```typescript
'use client'; // Required for hooks, event handlers

import { useState } from 'react';

export default function InteractivePage() {
  const [count, setCount] = useState(0);

  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

#### When to Use Client Components
- ✅ Event handlers (onClick, onChange)
- ✅ React hooks (useState, useEffect)
- ✅ Browser APIs (localStorage, window)
- ✅ TanStack Query, React Hook Form

#### When to Use Server Components
- ✅ Data fetching (no loading states needed)
- ✅ Direct database access
- ✅ Static content
- ✅ SEO-critical pages

### 7. API Client

```typescript
// lib/api.ts
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const api = {
  async getScenarios() {
    const res = await fetch(`${API_BASE}/api/v1/core/api/scenarios`);
    if (!res.ok) throw new Error('Failed to fetch scenarios');
    return res.json();
  },

  async runScenario(type: string) {
    const res = await fetch(
      `${API_BASE}/api/v1/core/api/scenarios/${type}/run`,
      { method: 'POST' }
    );
    if (!res.ok) throw new Error('Failed to run scenario');
    return res.json();
  },
};
```

### 8. Error Handling

```typescript
'use client';

import { useQuery } from '@tanstack/react-query';
import { Alert, AlertDescription } from '@/components/ui/alert';

export function ScenarioList() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['scenarios'],
    queryFn: api.getScenarios,
    retry: 3,
    retryDelay: 1000,
  });

  if (isLoading) {
    return <div className="animate-pulse">Loading...</div>;
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          {error.message}
          <button onClick={() => refetch()}>Retry</button>
        </AlertDescription>
      </Alert>
    );
  }

  return <div>{/* render data */}</div>;
}
```

### 9. Loading States

```typescript
// ✅ GOOD: Proper loading states
export function ScenarioRunner() {
  const mutation = useMutation({ mutationFn: api.runScenario });

  return (
    <Button 
      onClick={() => mutation.mutate('success')}
      disabled={mutation.isPending}
    >
      {mutation.isPending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Running...
        </>
      ) : (
        'Run Scenario'
      )}
    </Button>
  );
}

// ❌ BAD: No loading state
export function ScenarioRunner() {
  const mutation = useMutation({ mutationFn: api.runScenario });

  return (
    <Button onClick={() => mutation.mutate('success')}>
      Run Scenario
    </Button>
  );
}
```

### 10. TypeScript

```typescript
// ✅ GOOD: Proper types
interface Scenario {
  id: string;
  name: string;
  type: 'success' | 'validation_error' | 'system_error';
  status: 'pending' | 'running' | 'completed' | 'failed';
  createdAt: string;
}

export function ScenarioCard({ scenario }: { scenario: Scenario }) {
  return <div>{scenario.name}</div>;
}

// ❌ BAD: Any types
export function ScenarioCard({ scenario }: { scenario: any }) {
  return <div>{scenario.name}</div>;
}
```

## Checklist for New Features

Before merging:
- [ ] TanStack Query for all server state
- [ ] React Hook Form + Zod for forms
- [ ] shadcn/ui components (no custom UI from scratch)
- [ ] Tailwind for all styling (no inline styles)
- [ ] Proper loading and error states
- [ ] TypeScript types (no `any`)
- [ ] 'use client' only when necessary
- [ ] Responsive design (mobile-first)

## Common Mistakes

### ❌ Don't Do This
```typescript
// Using useState for server state
const [scenarios, setScenarios] = useState([]);
useEffect(() => {
  fetch('/api/scenarios').then(r => r.json()).then(setScenarios);
}, []);

// Using Redux for server state
const scenarios = useSelector(state => state.scenarios);

// Inline styles
<div style={{ padding: '16px' }}>...</div>

// Custom CSS
<div className={styles.container}>...</div>

// No error handling
const { data } = useQuery({ queryKey: ['scenarios'], queryFn: api.get });
return <div>{data.map(...)}</div>; // What if data is undefined?
```

### ✅ Do This Instead
```typescript
// TanStack Query for server state
const { data, isLoading, error } = useQuery({
  queryKey: ['scenarios'],
  queryFn: api.getScenarios,
});

if (isLoading) return <div>Loading...</div>;
if (error) return <div>Error: {error.message}</div>;

// Tailwind for styling
<div className="p-4">...</div>

// Proper error handling
return (
  <div>
    {data?.map((scenario) => (
      <div key={scenario.id}>{scenario.name}</div>
    ))}
  </div>
);
```
