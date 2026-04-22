# React Component Creation Skill

## Purpose
Create a new React component following Next.js App Router conventions, shadcn/ui patterns, and project best practices.

## When to Use
- Adding a new UI feature
- Creating a reusable component
- Building a new page or section

## What This Skill Does
1. Creates properly structured React components
2. Implements client/server component patterns correctly
3. Uses shadcn/ui components and Tailwind CSS
4. Integrates TanStack Query for data fetching
5. Implements React Hook Form for forms
6. Follows accessibility best practices

## Prerequisites
- You know if the component is client or server
- You understand the component's props and state
- You have the API endpoints ready (if data fetching needed)

## Step-by-Step Process

### Step 1: Determine Component Type

#### Server Component (Default)
Use when:
- No interactivity needed
- Data fetching on server
- SEO important
- No useState, useEffect, event handlers

#### Client Component
Use when:
- Interactive (onClick, onChange, etc.)
- Uses React hooks (useState, useEffect)
- Uses browser APIs
- Needs TanStack Query

### Step 2: Create Component File

```typescript
// For client components
'use client';

// For server components (no directive needed)
```

### Step 3: Basic Component Structure

#### Simple Display Component
```typescript
// components/my-component.tsx
interface MyComponentProps {
  title: string;
  description?: string;
  onAction?: () => void;
}

export function MyComponent({ title, description, onAction }: MyComponentProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold">{title}</h2>
      {description && (
        <p className="text-muted-foreground">{description}</p>
      )}
      {onAction && (
        <Button onClick={onAction}>Take Action</Button>
      )}
    </div>
  );
}
```

#### Data Fetching Component (TanStack Query)
```typescript
'use client';

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { apiClient } from '@/lib/api';

interface DataDisplayProps {
  id: string;
}

export function DataDisplay({ id }: DataDisplayProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['myData', id],
    queryFn: () => apiClient.getById(id),
  });

  if (isLoading) {
    return <Skeleton className="h-32 w-full" />;
  }

  if (error) {
    return (
      <Card className="border-destructive">
        <CardContent className="pt-6">
          <p className="text-destructive">Failed to load data</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{data.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p>{data.description}</p>
      </CardContent>
    </Card>
  );
}
```

#### Form Component (React Hook Form + Zod)
```typescript
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  age: z.number().min(18, 'Must be at least 18 years old'),
});

type FormValues = z.infer<typeof formSchema>;

interface MyFormProps {
  onSuccess?: () => void;
}

export function MyForm({ onSuccess }: MyFormProps) {
  const queryClient = useQueryClient();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      email: '',
      age: 18,
    },
  });

  const mutation = useMutation({
    mutationFn: (data: FormValues) => apiClient.create(data),
    onSuccess: () => {
      toast.success('Successfully created!');
      queryClient.invalidateQueries({ queryKey: ['myData'] });
      form.reset();
      onSuccess?.();
    },
    onError: (error) => {
      toast.error('Failed to create: ' + error.message);
    },
  });

  const onSubmit = (data: FormValues) => {
    mutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Name</FormLabel>
              <FormControl>
                <Input placeholder="John Doe" {...field} />
              </FormControl>
              <FormDescription>Your full name</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input type="email" placeholder="john@example.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="age"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Age</FormLabel>
              <FormControl>
                <Input 
                  type="number" 
                  {...field} 
                  onChange={(e) => field.onChange(parseInt(e.target.value))}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Submitting...' : 'Submit'}
        </Button>
      </form>
    </Form>
  );
}
```

### Step 4: Using shadcn/ui Components

#### Common Patterns

**Card Layout**
```typescript
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

<Card>
  <CardHeader>
    <CardTitle>Title</CardTitle>
    <CardDescription>Description</CardDescription>
  </CardHeader>
  <CardContent>
    Content here
  </CardContent>
</Card>
```

**Button Variants**
```typescript
import { Button } from '@/components/ui/button';

<Button variant="default">Default</Button>
<Button variant="destructive">Delete</Button>
<Button variant="outline">Cancel</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>
```

**Dialog/Modal**
```typescript
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

<Dialog>
  <DialogTrigger asChild>
    <Button>Open</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Title</DialogTitle>
      <DialogDescription>Description</DialogDescription>
    </DialogHeader>
    <div>Content</div>
  </DialogContent>
</Dialog>
```

**Table**
```typescript
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

<Table>
  <TableHeader>
    <TableRow>
      <TableHead>Name</TableHead>
      <TableHead>Status</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    {data.map((item) => (
      <TableRow key={item.id}>
        <TableCell>{item.name}</TableCell>
        <TableCell>{item.status}</TableCell>
      </TableRow>
    ))}
  </TableBody>
</Table>
```

### Step 5: Styling with Tailwind CSS

#### Common Patterns
```typescript
// Layout
<div className="container mx-auto px-4">
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
<div className="flex items-center justify-between">
<div className="space-y-4">

// Typography
<h1 className="text-4xl font-bold">
<h2 className="text-2xl font-semibold">
<p className="text-muted-foreground">
<span className="text-sm text-gray-500">

// Colors
<div className="bg-primary text-primary-foreground">
<div className="bg-destructive text-destructive-foreground">
<div className="bg-muted text-muted-foreground">

// Spacing
<div className="p-4">        // padding all sides
<div className="px-4 py-2">  // padding x and y
<div className="mt-4 mb-2">  // margin top and bottom
<div className="space-y-4">  // vertical spacing between children

// Responsive
<div className="hidden md:block">  // hide on mobile, show on tablet+
<div className="w-full md:w-1/2">  // full width on mobile, half on tablet+
```

### Step 6: Accessibility

```typescript
// Always include labels
<label htmlFor="email">Email</label>
<input id="email" type="email" />

// Use semantic HTML
<button type="button">Click</button>
<nav>...</nav>
<main>...</main>
<article>...</article>

// Add ARIA attributes when needed
<button aria-label="Close dialog" onClick={onClose}>
  <X className="h-4 w-4" />
</button>

// Keyboard navigation
<div 
  role="button" 
  tabIndex={0}
  onKeyDown={(e) => e.key === 'Enter' && onClick()}
  onClick={onClick}
>
```

## Checklist

Before considering the component complete:
- [ ] Correct 'use client' directive (if needed)
- [ ] TypeScript interfaces for props
- [ ] Proper error handling
- [ ] Loading states
- [ ] Accessibility attributes
- [ ] Responsive design
- [ ] shadcn/ui components used correctly
- [ ] Tailwind CSS classes applied
- [ ] Form validation (if form)
- [ ] Data fetching with TanStack Query (if needed)

## Common Pitfalls

### ❌ Don't
- Use 'use client' unnecessarily
- Fetch data in client components without TanStack Query
- Forget loading and error states
- Ignore accessibility
- Use inline styles instead of Tailwind
- Forget to memoize expensive computations

### ✅ Do
- Default to server components
- Use TanStack Query for all data fetching
- Show loading skeletons
- Handle errors gracefully
- Use semantic HTML
- Use Tailwind utility classes
- Memoize with useMemo/useCallback when needed

## Related Files
- `.cursor/rules/code-conventions.md` - Coding standards
- `components/ui/` - shadcn/ui components
- `lib/api.ts` - API client
- `app/` - Next.js pages
