# Prisma Patterns

## Mandatory Rules

### 1. Prisma is the ONLY ORM
- ❌ No TypeORM, Sequelize, Knex, or other ORMs
- ❌ No raw SQL queries (`$queryRaw`, `$executeRaw`) except for migrations
- ✅ Use Prisma Client for all database operations

### 2. Repository Pattern
All database access MUST go through repositories:

```typescript
// ✅ GOOD: Repository pattern
@Injectable()
export class ScenarioRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateScenarioDto): Promise<Scenario> {
    return this.prisma.scenario.create({ data });
  }

  async findById(id: string): Promise<Scenario | null> {
    return this.prisma.scenario.findUnique({ where: { id } });
  }
}

// ❌ BAD: Direct Prisma usage in service
@Injectable()
export class ScenarioService {
  constructor(private readonly prisma: PrismaService) {}
  
  async run() {
    return this.prisma.scenario.create({ data }); // NO!
  }
}
```

### 3. Schema Management

#### Naming Conventions
```prisma
// Models: PascalCase, singular
model Scenario {
  id        String   @id @default(uuid())
  name      String
  type      ScenarioType
  status    ScenarioStatus
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

// Enums: PascalCase
enum ScenarioType {
  success
  validation_error
  system_error
  slow_request
  teapot
}

// Fields: camelCase
// Relations: camelCase, plural for many
model User {
  id        String     @id
  scenarios Scenario[] // plural for one-to-many
}
```

#### Required Fields
Every model MUST have:
- `id` (UUID or auto-increment)
- `createdAt` (timestamp)
- `updatedAt` (timestamp with `@updatedAt`)

```prisma
model Example {
  id        String   @id @default(uuid())
  // ... other fields
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### 4. Migrations

#### Creating Migrations
```bash
# Development: Create and apply migration
npx prisma migrate dev --name add_scenario_metadata

# Production: Apply existing migrations
npx prisma migrate deploy
```

#### Migration Rules
- ✅ Always name migrations descriptively
- ✅ Test migrations on dev database first
- ✅ Never edit applied migrations
- ❌ Never use `prisma db push` in production
- ❌ Never delete migration files

#### Breaking Changes
For breaking schema changes:
1. Add new column (nullable or with default)
2. Deploy code that writes to both old and new
3. Backfill data
4. Deploy code that reads from new column
5. Remove old column in separate migration

### 5. Query Patterns

#### Select Specific Fields
```typescript
// ✅ GOOD: Select only needed fields
async findById(id: string) {
  return this.prisma.scenario.findUnique({
    where: { id },
    select: {
      id: true,
      name: true,
      type: true,
      status: true,
    },
  });
}

// ❌ BAD: Select all fields when not needed
async findById(id: string) {
  return this.prisma.scenario.findUnique({ where: { id } });
}
```

#### Pagination
```typescript
// ✅ GOOD: Cursor-based pagination for large datasets
async findMany(cursor?: string, limit = 20) {
  return this.prisma.scenario.findMany({
    take: limit,
    skip: cursor ? 1 : 0,
    cursor: cursor ? { id: cursor } : undefined,
    orderBy: { createdAt: 'desc' },
  });
}

// ✅ ACCEPTABLE: Offset pagination for small datasets
async findMany(page = 1, limit = 20) {
  return this.prisma.scenario.findMany({
    take: limit,
    skip: (page - 1) * limit,
    orderBy: { createdAt: 'desc' },
  });
}
```

#### Relations
```typescript
// ✅ GOOD: Include relations explicitly
async findWithRelations(id: string) {
  return this.prisma.user.findUnique({
    where: { id },
    include: {
      scenarios: {
        where: { status: 'completed' },
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });
}

// ❌ BAD: N+1 queries
async findWithRelations(id: string) {
  const user = await this.prisma.user.findUnique({ where: { id } });
  const scenarios = await this.prisma.scenario.findMany({ 
    where: { userId: id } 
  });
  return { ...user, scenarios };
}
```

### 6. Transactions

#### Use Transactions for Multi-Step Operations
```typescript
// ✅ GOOD: Transaction for atomic operations
async transferScenario(scenarioId: string, fromUserId: string, toUserId: string) {
  return this.prisma.$transaction(async (tx) => {
    const scenario = await tx.scenario.update({
      where: { id: scenarioId },
      data: { userId: toUserId },
    });

    await tx.auditLog.create({
      data: {
        action: 'scenario_transferred',
        fromUserId,
        toUserId,
        scenarioId,
      },
    });

    return scenario;
  });
}

// ❌ BAD: No transaction, partial updates possible
async transferScenario(scenarioId: string, fromUserId: string, toUserId: string) {
  const scenario = await this.prisma.scenario.update({
    where: { id: scenarioId },
    data: { userId: toUserId },
  });

  await this.prisma.auditLog.create({
    data: { action: 'scenario_transferred', fromUserId, toUserId, scenarioId },
  });

  return scenario;
}
```

### 7. Error Handling

```typescript
// ✅ GOOD: Handle Prisma errors
async findById(id: string): Promise<Scenario> {
  try {
    const scenario = await this.prisma.scenario.findUnique({ where: { id } });
    
    if (!scenario) {
      throw new NotFoundError(`Scenario ${id} not found`);
    }
    
    return scenario;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        throw new NotFoundError('Scenario not found');
      }
    }
    throw error;
  }
}
```

### 8. Performance

#### Indexes
Add indexes for frequently queried fields:
```prisma
model Scenario {
  id        String   @id @default(uuid())
  userId    String
  type      ScenarioType
  status    ScenarioStatus
  createdAt DateTime @default(now())

  @@index([userId, createdAt])
  @@index([type, status])
}
```

#### Connection Pooling
Configure in `schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  // Connection pool settings
  // connection_limit = 10
}
```

### 9. Testing

#### Use Test Database
```typescript
// In test setup
beforeAll(async () => {
  await prisma.$connect();
});

afterAll(async () => {
  await prisma.$disconnect();
});

beforeEach(async () => {
  // Clean database between tests
  await prisma.scenario.deleteMany();
});
```

#### Mock Prisma in Unit Tests
```typescript
const mockPrisma = {
  scenario: {
    create: jest.fn(),
    findUnique: jest.fn(),
  },
};

// Use mock in tests
```

### 10. Type Safety

```typescript
// ✅ GOOD: Use generated Prisma types
import { Scenario, ScenarioType } from '@prisma/client';

async create(data: Prisma.ScenarioCreateInput): Promise<Scenario> {
  return this.prisma.scenario.create({ data });
}

// ❌ BAD: Manual types that can drift
interface ScenarioData {
  name: string;
  type: string; // Should be ScenarioType enum
}
```

## Checklist for Database Changes

Before modifying schema:
- [ ] Migration name is descriptive
- [ ] All models have id, createdAt, updatedAt
- [ ] Enums use snake_case values
- [ ] Indexes added for query patterns
- [ ] Breaking changes handled with multi-step migration
- [ ] Migration tested on dev database
- [ ] Repository methods updated
- [ ] Types regenerated (`npx prisma generate`)

## Common Mistakes

### ❌ Don't Do This
```typescript
// Raw SQL
await prisma.$queryRaw`SELECT * FROM scenarios`;

// Direct Prisma in service
class Service {
  constructor(private prisma: PrismaService) {}
  async run() {
    return this.prisma.scenario.create({ data });
  }
}

// Missing error handling
async findById(id: string) {
  return this.prisma.scenario.findUnique({ where: { id } });
  // What if not found?
}

// N+1 queries
for (const user of users) {
  user.scenarios = await prisma.scenario.findMany({ 
    where: { userId: user.id } 
  });
}
```

### ✅ Do This Instead
```typescript
// Repository pattern
class Repository {
  constructor(private prisma: PrismaService) {}
  async create(data: CreateDto) {
    return this.prisma.scenario.create({ data });
  }
}

// Proper error handling
async findById(id: string): Promise<Scenario> {
  const scenario = await this.prisma.scenario.findUnique({ where: { id } });
  if (!scenario) {
    throw new NotFoundError('Scenario not found');
  }
  return scenario;
}

// Include relations
const users = await prisma.user.findMany({
  include: { scenarios: true },
});
```
