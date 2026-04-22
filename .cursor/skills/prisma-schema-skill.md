---
name: Prisma Schema Management
description: Safely modify Prisma schema, create migrations, and handle breaking changes
---

# Prisma Schema Management Skill

## Purpose
Safely modify database schema using Prisma, create migrations, and handle breaking changes without data loss.

## When to Use
- Adding new models or fields
- Modifying existing schema
- Creating relationships between models
- Changing field types or constraints
- Removing deprecated fields

## What This Skill Does
1. Guides through safe schema modifications
2. Creates properly named migrations
3. Handles breaking changes with multi-step migrations
4. Ensures data integrity
5. Updates TypeScript types automatically

## Prerequisites
- Docker containers are running (`docker compose up -d`)
- You understand the data model requirements
- You have a backup strategy for production

## Step-by-Step Process

### Step 1: Assess Change Impact

Ask yourself:
- **Is this a breaking change?** (removing fields, changing types, adding required fields)
- **Will existing data be affected?**
- **Do I need to backfill data?**
- **Are there dependent services?**

### Step 2: Modify Schema

#### Adding a New Model
```prisma
// prisma/schema.prisma

model User {
  id        String   @id @default(uuid())
  email     String   @unique
  name      String
  scenarios Scenario[]
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([email])
}
```

**Checklist:**
- [ ] Model name is PascalCase, singular
- [ ] Has `id` field (UUID or auto-increment)
- [ ] Has `createdAt` and `updatedAt`
- [ ] Indexes added for frequently queried fields
- [ ] Relations defined correctly

#### Adding a Non-Breaking Field
```prisma
model Scenario {
  id          String   @id @default(uuid())
  name        String
  type        ScenarioType
  status      ScenarioStatus
  // ✅ SAFE: New optional field
  description String?  // nullable
  // ✅ SAFE: New field with default
  priority    Int      @default(0)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

#### Adding a Breaking Field (Multi-Step)
```prisma
// ❌ DANGEROUS: Adding required field without default
model Scenario {
  userId String // This will fail if data exists!
}

// ✅ SAFE: Step 1 - Add as nullable
model Scenario {
  userId String?
}

// After backfilling data...
// ✅ SAFE: Step 2 - Make required
model Scenario {
  userId String
}
```

#### Adding Relations
```prisma
model User {
  id        String     @id @default(uuid())
  scenarios Scenario[]
}

model Scenario {
  id     String @id @default(uuid())
  userId String
  user   User   @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([userId])
}
```

**Checklist:**
- [ ] Foreign key field defined (`userId`)
- [ ] Relation field defined (`user`)
- [ ] `@relation` decorator with `fields` and `references`
- [ ] `onDelete` behavior specified (Cascade, SetNull, Restrict)
- [ ] Index added on foreign key

#### Adding Enums
```prisma
enum ScenarioType {
  success
  validation_error
  system_error
  slow_request
  teapot
}

model Scenario {
  type ScenarioType
}
```

**Naming:**
- Enum name: PascalCase
- Enum values: snake_case

### Step 3: Create Migration

#### Development Migration
```bash
# Create and apply migration
npx prisma migrate dev --name add_user_model

# This will:
# 1. Create migration file in prisma/migrations/
# 2. Apply migration to database
# 3. Regenerate Prisma Client
```

#### Migration Naming Convention
```bash
# Good names (descriptive)
npx prisma migrate dev --name add_user_model
npx prisma migrate dev --name add_scenario_description
npx prisma migrate dev --name make_user_id_required
npx prisma migrate dev --name add_user_scenario_relation

# Bad names (vague)
npx prisma migrate dev --name update
npx prisma migrate dev --name changes
npx prisma migrate dev --name fix
```

### Step 4: Review Generated Migration

```bash
# Check the generated SQL
cat prisma/migrations/<timestamp>_<name>/migration.sql
```

**Verify:**
- [ ] SQL looks correct
- [ ] No unexpected DROP statements
- [ ] Indexes created where needed
- [ ] Constraints are correct

### Step 5: Test Migration Locally

```bash
# Reset database and reapply all migrations
npx prisma migrate reset

# Or just apply pending migrations
npx prisma migrate deploy
```

**Test:**
- [ ] Migration applies without errors
- [ ] Existing data preserved (if applicable)
- [ ] Application starts successfully
- [ ] CRUD operations work

### Step 6: Update Repository Layer

```typescript
// repositories/user.repository.ts
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@libs/prisma';
import { User, Prisma } from '@prisma/client';

@Injectable()
export class UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.UserCreateInput): Promise<User> {
    return this.prisma.user.create({ data });
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ 
      where: { id },
      include: { scenarios: true }, // Include relations if needed
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }
}
```

### Step 7: Regenerate Prisma Client

```bash
# Generate TypeScript types
npx prisma generate
```

This updates:
- `@prisma/client` types
- Prisma Client methods
- Type definitions for models

## Handling Breaking Changes

### Scenario: Changing Field Type

**Problem:** Change `priority` from `String` to `Int`

**Solution: Multi-Step Migration**

#### Step 1: Add New Field
```prisma
model Scenario {
  priority    String  // old field
  priorityInt Int?    // new field (nullable)
}
```

```bash
npx prisma migrate dev --name add_priority_int
```

#### Step 2: Backfill Data
```typescript
// Create a script: scripts/backfill-priority.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function backfill() {
  const scenarios = await prisma.scenario.findMany();
  
  for (const scenario of scenarios) {
    const priorityInt = parseInt(scenario.priority, 10) || 0;
    await prisma.scenario.update({
      where: { id: scenario.id },
      data: { priorityInt },
    });
  }
  
  console.log(`Backfilled ${scenarios.length} scenarios`);
}

backfill()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

```bash
# Run backfill
npx ts-node scripts/backfill-priority.ts
```

#### Step 3: Make New Field Required
```prisma
model Scenario {
  priority    String  // old field
  priorityInt Int     // now required
}
```

```bash
npx prisma migrate dev --name make_priority_int_required
```

#### Step 4: Remove Old Field
```prisma
model Scenario {
  priorityInt Int
}
```

```bash
npx prisma migrate dev --name remove_old_priority
```

#### Step 5: Rename Field
```prisma
model Scenario {
  priority Int  // renamed from priorityInt
}
```

```bash
npx prisma migrate dev --name rename_priority_int_to_priority
```

### Scenario: Adding Required Field

**Problem:** Add required `userId` field to existing `Scenario` model

**Solution:**

#### Step 1: Add as Nullable
```prisma
model Scenario {
  userId String?
  user   User?   @relation(fields: [userId], references: [id])
}
```

```bash
npx prisma migrate dev --name add_user_id_nullable
```

#### Step 2: Backfill with Default User
```typescript
// Create default user first
const defaultUser = await prisma.user.create({
  data: { email: 'system@example.com', name: 'System' },
});

// Update all scenarios
await prisma.scenario.updateMany({
  where: { userId: null },
  data: { userId: defaultUser.id },
});
```

#### Step 3: Make Required
```prisma
model Scenario {
  userId String
  user   User   @relation(fields: [userId], references: [id])
}
```

```bash
npx prisma migrate dev --name make_user_id_required
```

## Common Patterns

### Soft Delete
```prisma
model Scenario {
  id        String    @id @default(uuid())
  deletedAt DateTime?
  
  @@index([deletedAt])
}

// In repository
async findAll() {
  return this.prisma.scenario.findMany({
    where: { deletedAt: null },
  });
}

async softDelete(id: string) {
  return this.prisma.scenario.update({
    where: { id },
    data: { deletedAt: new Date() },
  });
}
```

### Timestamps
```prisma
model Scenario {
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

### Unique Constraints
```prisma
model User {
  email String @unique
  
  @@unique([firstName, lastName])
}
```

### Composite Keys
```prisma
model UserRole {
  userId String
  roleId String
  
  user User @relation(fields: [userId], references: [id])
  role Role @relation(fields: [roleId], references: [id])
  
  @@id([userId, roleId])
}
```

### JSON Fields
```prisma
model Scenario {
  metadata Json?
}

// Usage
await prisma.scenario.create({
  data: {
    metadata: { key: 'value', nested: { data: 123 } },
  },
});
```

## Production Deployment

### Before Deploying

1. **Test migration locally**
   ```bash
   npx prisma migrate reset
   npx prisma migrate deploy
   ```

2. **Backup database**
   ```bash
   pg_dump -h localhost -U postgres signal-lab > backup.sql
   ```

3. **Review migration SQL**
   ```bash
   cat prisma/migrations/<timestamp>_<name>/migration.sql
   ```

### Deployment Steps

1. **Apply migration**
   ```bash
   npx prisma migrate deploy
   ```

2. **Verify application**
   - Check logs for errors
   - Test critical endpoints
   - Monitor metrics

3. **Rollback if needed**
   ```bash
   # Restore from backup
   psql -h localhost -U postgres signal-lab < backup.sql
   ```

## Troubleshooting

### Migration Failed

```bash
# Check migration status
npx prisma migrate status

# Mark migration as applied (if manually fixed)
npx prisma migrate resolve --applied <migration_name>

# Mark migration as rolled back
npx prisma migrate resolve --rolled-back <migration_name>
```

### Schema Drift

```bash
# Check for drift
npx prisma migrate diff \
  --from-schema-datamodel prisma/schema.prisma \
  --to-schema-datasource prisma/schema.prisma

# Reset to clean state
npx prisma migrate reset
```

### Type Errors After Migration

```bash
# Regenerate Prisma Client
npx prisma generate

# Restart TypeScript server in IDE
# VS Code: Cmd+Shift+P -> "TypeScript: Restart TS Server"
```

## Checklist

Before committing schema changes:
- [ ] Schema follows naming conventions
- [ ] All models have id, createdAt, updatedAt
- [ ] Indexes added for query patterns
- [ ] Breaking changes handled with multi-step migrations
- [ ] Migration tested locally
- [ ] Migration SQL reviewed
- [ ] Prisma Client regenerated
- [ ] Repository layer updated
- [ ] Application tested end-to-end
- [ ] Migration name is descriptive

## Common Mistakes

### ❌ Don't Do This
```prisma
// Missing required fields
model User {
  name String
}

// No indexes on foreign keys
model Scenario {
  userId String
  user   User @relation(fields: [userId], references: [id])
}

// Adding required field without default
model Scenario {
  userId String // Will fail if data exists!
}

// Using raw SQL
await prisma.$executeRaw`DELETE FROM scenarios`;
```

### ✅ Do This Instead
```prisma
// Complete model
model User {
  id        String   @id @default(uuid())
  name      String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

// Indexed foreign key
model Scenario {
  userId String
  user   User @relation(fields: [userId], references: [id])
  
  @@index([userId])
}

// Add as nullable first
model Scenario {
  userId String?
}

// Use Prisma Client methods
await prisma.scenario.deleteMany({ where: { status: 'completed' } });
```

## Related Files
- `.cursor/rules/prisma-patterns.md` - Prisma best practices
- `prisma/schema.prisma` - Database schema
- `prisma/migrations/` - Migration history
- `libs/prisma/` - Prisma service
