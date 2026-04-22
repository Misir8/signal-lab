# Cursor AI Layer Documentation

This directory contains the AI layer configuration for Signal Lab, enabling Cursor AI to understand the project structure, conventions, and workflows without manual onboarding.

## Overview

The AI layer consists of:
- **Rules**: Project conventions and constraints
- **Skills**: Reusable workflows for common tasks
- **Commands**: Quick actions for specific scenarios
- **Hooks**: Automated checks and reminders

## Table of Contents

- [Rules](#rules)
- [Skills](#skills)
- [Commands](#commands)
- [Hooks](#hooks)
- [Marketplace Skills](#marketplace-skills)
- [Usage Examples](#usage-examples)

---

## Rules

Rules define project conventions, constraints, and best practices. They are always included in the AI context.

### 📋 code-conventions.md
**What it fixes:** Naming conventions, file structure, code patterns

**Key points:**
- TypeScript everywhere (no `.js` files)
- File naming: `PascalCase.tsx` for components, `kebab-case.ts` for utilities
- Module structure: controllers → services → repositories
- React patterns: TanStack Query, React Hook Form, shadcn/ui

**When to reference:** When creating new files, modules, or components

---

### 🚨 observability-guardrails.md
**What it fixes:** Observability requirements and patterns

**Key points:**
- Structured logging only (no `console.log`)
- Required metrics: counters, histograms
- Sentry integration for errors
- Dashboard requirements
- No sensitive data in logs

**When to reference:** When adding new features or debugging production issues

---

### 🔒 stack-constraints.md
**What it fixes:** Technology stack restrictions

**Key points:**
- **Frontend:** Next.js 14+ (App Router), shadcn/ui, Tailwind, TanStack Query, React Hook Form
- **Backend:** NestJS, TypeScript, Prisma
- **Observability:** Prometheus, Loki, Grafana, Sentry
- **No substitutions** without approval

**When to reference:** Before adding new dependencies

---

### 🗄️ prisma-patterns.md
**What it fixes:** Database access patterns and Prisma usage

**Key points:**
- Prisma is the ONLY ORM (no raw SQL)
- Repository pattern required
- Migration naming conventions
- Schema naming: PascalCase models, camelCase fields
- All models need: `id`, `createdAt`, `updatedAt`

**When to reference:** When modifying database schema or creating repositories

---

### ⚛️ frontend-patterns.md
**What it fixes:** React/Next.js patterns and forbidden libraries

**Key points:**
- ❌ No Redux, MobX, Zustand, SWR, Formik, Yup, styled-components
- ✅ Use TanStack Query, React Hook Form, Zod, Tailwind, shadcn/ui
- Server components by default, client components only when needed
- Query key conventions: hierarchical structure

**When to reference:** When building UI features or forms

---

### 🛡️ error-handling.md
**What it fixes:** Error handling patterns on backend and frontend

**Key points:**
- Custom error classes: `BadRequestError`, `NotFoundError`, `InternalError`
- Error mapping to HTTP status codes
- Sentry integration for unexpected errors
- Frontend error boundaries and retry logic

**When to reference:** When implementing error handling or debugging issues

---

## Skills

Skills are reusable workflows for common development tasks. Activate them with `@skill-name`.

### 🔍 observability-skill.md
**Purpose:** Add comprehensive observability to any feature

**When to use:**
- Adding a new API endpoint
- Implementing a new business feature
- Debugging production issues

**What it does:**
1. Adds structured logging (entry, exit, error)
2. Implements metrics (counters, histograms)
3. Integrates Sentry error tracking
4. Updates Grafana dashboards

**Example:** `@observability-skill` when adding a new service method

---

### 🏗️ nestjs-module-skill.md
**Purpose:** Create a new NestJS module with full structure

**When to use:**
- Adding a new feature domain (users, orders, notifications)
- Creating a new API resource

**What it does:**
1. Creates module structure (controller, service, repository, DTOs)
2. Sets up dependency injection
3. Implements observability from the start
4. Includes basic tests

**Example:** `@nestjs-module-skill` when scaffolding a new module

---

### ⚛️ react-component-skill.md
**Purpose:** Create React components following Next.js conventions

**When to use:**
- Adding a new UI feature
- Creating a reusable component
- Building a new page

**What it does:**
1. Creates properly structured components
2. Implements client/server patterns correctly
3. Uses shadcn/ui and Tailwind
4. Integrates TanStack Query and React Hook Form

**Example:** `@react-component-skill` when building UI

---

### 🗄️ prisma-schema-skill.md
**Purpose:** Safely modify Prisma schema and create migrations

**When to use:**
- Adding new models or fields
- Modifying existing schema
- Handling breaking changes

**What it does:**
1. Guides through safe schema modifications
2. Creates properly named migrations
3. Handles breaking changes with multi-step migrations
4. Updates TypeScript types automatically

**Example:** `@prisma-schema-skill` when changing database schema

---

### ✅ observability-review-skill.md
**Purpose:** Review code for observability completeness

**When to use:**
- Before merging a PR
- After implementing a new feature
- During code review

**What it does:**
1. Checks for required logging
2. Verifies metrics instrumentation
3. Validates error tracking
4. Confirms dashboard coverage

**Example:** `@observability-review-skill` before submitting PR

---

## Commands

Commands are quick actions for specific scenarios. Use them with `@command-name`.

### ➕ add-endpoint.md
**Purpose:** Add a new API endpoint with observability

**Usage:** `@add-endpoint <module> <method> <path> <description>`

**Example:**
```
@add-endpoint scenario POST /api/scenarios/:type/run "Run a scenario by type"
```

**What it does:**
1. Adds endpoint to controller
2. Implements service method
3. Adds DTOs with validation
4. Includes observability (logs, metrics)
5. Updates Swagger documentation

---

### 🔍 check-obs.md
**Purpose:** Verify observability is properly configured

**Usage:** `@check-obs <feature-name>`

**Example:**
```
@check-obs scenario
```

**What it does:**
1. Scans code for observability patterns
2. Checks logging completeness
3. Verifies metrics instrumentation
4. Validates error tracking
5. Confirms dashboard coverage

---

### 🏥 health-check.md
**Purpose:** Check health of entire Docker stack

**Usage:** `@health-check`

**What it does:**
1. Checks all Docker containers
2. Verifies service health endpoints
3. Tests database connectivity
4. Validates observability stack
5. Runs end-to-end test

---

### 🐛 debug-observability.md
**Purpose:** Debug observability issues

**Usage:** `@debug-observability <issue-type>`

**Issue types:** `logs`, `metrics`, `errors`, `all`

**What it does:**
1. Verifies observability services are running
2. Checks configuration
3. Tests connectivity
4. Validates data flow
5. Provides troubleshooting steps

---

### 🚀 dev-setup.md
**Purpose:** Set up development environment from scratch

**Usage:** `@dev-setup`

**What it does:**
1. Checks prerequisites
2. Installs dependencies
3. Sets up environment variables
4. Generates Prisma client
5. Starts Docker services
6. Runs migrations

---

### 📋 run-prd.md
**Purpose:** Execute a PRD by breaking it into tasks

**Usage:** `@run-prd <prd-file-path>`

**Example:**
```
@run-prd docs/PRD-004-user-authentication.md
```

**What it does:**
1. Parses PRD document
2. Extracts requirements and acceptance criteria
3. Creates implementation plan
4. Executes tasks in order
5. Validates against acceptance criteria
6. Generates completion report

---

## Hooks

Hooks are automated checks that run at specific lifecycle events. They are configured in `.cursor/hooks.json`.

### 🗄️ check-prisma-schema.js
**Trigger:** After editing `prisma/schema.prisma`

**Problem it solves:** Developers forget to run migrations and regenerate Prisma Client after schema changes

**What it does:**
- Detects when Prisma schema is modified
- Reminds to create migration
- Reminds to regenerate Prisma Client
- Reminds to restart backend

**Example output:**
```
⚠️  Prisma Schema Modified!

You've edited the Prisma schema. Don't forget to:

1. Create a migration:
   npx prisma migrate dev --name <descriptive_name>

2. Regenerate Prisma Client:
   npx prisma generate

3. Restart the backend:
   docker compose restart backend
```

---

### 🔍 check-observability.js
**Trigger:** After editing service or controller files

**Problem it solves:** New endpoints are created without proper observability

**What it does:**
- Scans edited service/controller files
- Checks for LoggerService injection
- Checks for MetricsService injection
- Checks for Sentry integration
- Provides recommendations if missing

**Example output:**
```
⚠️  Observability Check: scenario.service.ts

❌ LoggerService not injected
❌ No logging statements found
⚠️  MetricsService not injected (recommended for services)

Recommendations:
- Add LoggerService injection
- Add logging at entry/exit/error points
- Add MetricsService for counters and histograms
```

---

### 🚨 check-dangerous-commands.js
**Trigger:** Before executing shell commands

**Problem it solves:** Prevents execution of dangerous commands that could damage the system

**What it does:**
- Blocks extremely dangerous commands (`rm -rf /`, fork bombs)
- Warns about risky commands (`rm -rf`, `sudo`, `chmod 777`)
- Logs all blocked/warned commands

**Example output:**
```
🚨 BLOCKED: Attempting to delete root directory!

Command: rm -rf /

This command is too dangerous to execute.
```

---

### 📝 session-summary.js
**Trigger:** When agent session completes

**Problem it solves:** Provides context about what happened during the session

**What it does:**
- Shows session status (completed, aborted, error)
- Lists recent events from the session
- Suggests next steps (run tests, check observability, commit)
- Creates session summary file

**Example output:**
```
✅ Agent Session COMPLETED

Conversation ID: 668320d2-2fd8-4888-b33c-2a466fec86e7
Generation ID: 490b90b7-a2ce-4c2c-bb76-cb77b125df2f

Next Steps:
- Run tests: npm test
- Check observability: @check-obs
- Verify changes: @health-check
- Commit changes: git add -A && git commit -m "..."
```

---

## Marketplace Skills

Marketplace skills provide additional context from the Cursor community. They complement our custom skills.

### 📦 Recommended Marketplace Skills

We recommend installing these marketplace skills to complement the custom skills:

#### 1. **next-best-practices** or **vercel-react-best-practices**
**Why:** Provides Next.js 14+ App Router patterns, server/client component guidance, and React best practices

**What custom skills don't cover:** 
- Next.js-specific optimizations (Image, Font, Metadata)
- Advanced App Router patterns (parallel routes, intercepting routes)
- Next.js caching strategies

**When to use:** Building Next.js pages, optimizing performance, SEO

---

#### 2. **shadcn-ui**
**Why:** Provides component usage patterns, customization examples, and accessibility guidelines

**What custom skills don't cover:**
- Detailed component API documentation
- Advanced customization patterns
- Theme configuration

**When to use:** Using shadcn/ui components, customizing themes

---

#### 3. **tailwind-design-system** or **tailwind-v4-shadcn**
**Why:** Provides Tailwind utility patterns, responsive design, and design system conventions

**What custom skills don't cover:**
- Advanced Tailwind patterns (arbitrary values, plugins)
- Design system tokens
- Responsive design best practices

**When to use:** Styling components, building responsive layouts

---

#### 4. **nestjs-best-practices**
**Why:** Provides NestJS patterns, decorators, middleware, and architecture guidance

**What custom skills don't cover:**
- Advanced NestJS features (guards, interceptors, pipes)
- Microservices patterns
- GraphQL integration

**When to use:** Building complex NestJS features, implementing guards/interceptors

---

#### 5. **prisma-orm**
**Why:** Provides Prisma Client API, query optimization, and advanced features

**What custom skills don't cover:**
- Advanced Prisma features (raw queries when necessary, full-text search)
- Performance optimization techniques
- Prisma Studio usage

**When to use:** Complex database queries, performance optimization

---

#### 6. **docker-expert**
**Why:** Provides Docker best practices, multi-stage builds, and optimization

**What custom skills don't cover:**
- Advanced Docker patterns (multi-stage builds, layer optimization)
- Docker Compose networking
- Container security

**When to use:** Optimizing Docker images, debugging container issues

---

#### 7. **postgresql-table-design**
**Why:** Provides database design patterns, indexing strategies, and performance tuning

**What custom skills don't cover:**
- Advanced PostgreSQL features (partitioning, materialized views)
- Query optimization
- Index strategies

**When to use:** Designing complex schemas, optimizing database performance

---

### How to Install Marketplace Skills

1. Open Cursor Settings
2. Go to "Cursor Settings" → "Features" → "Skills"
3. Browse marketplace skills
4. Click "Install" on recommended skills
5. Restart Cursor to activate

---

## Usage Examples

### Example 1: Adding a New Feature

```bash
# 1. Create NestJS module
@nestjs-module-skill

# 2. Modify Prisma schema
@prisma-schema-skill

# 3. Add endpoint with observability
@add-endpoint user POST /api/users "Create a new user"

# 4. Check observability
@check-obs user

# 5. Run health check
@health-check
```

### Example 2: Building UI Feature

```bash
# 1. Create React component
@react-component-skill

# 2. Reference frontend patterns
# Check .cursor/rules/frontend-patterns.md

# 3. Use shadcn/ui components
# Reference shadcn-ui marketplace skill

# 4. Test in browser
npm run dev
```

### Example 3: Debugging Observability

```bash
# 1. Check if observability is working
@check-obs scenario

# 2. Debug specific issue
@debug-observability logs

# 3. Review code
@observability-review-skill

# 4. Fix issues and verify
@health-check
```

### Example 4: Implementing a PRD

```bash
# 1. Run PRD workflow
@run-prd docs/PRD-005-notifications.md

# 2. Follow generated implementation plan
# 3. Validate against acceptance criteria
# 4. Generate completion report
```

---

## Maintenance

### Updating Rules

When project conventions change:
1. Update relevant rule file in `.cursor/rules/`
2. Document the change in git commit
3. Notify team members

### Adding New Skills

When creating a new skill:
1. Create skill file in `.cursor/skills/`
2. Follow existing skill structure
3. Add frontmatter with name and description
4. Update this README

### Adding New Commands

When creating a new command:
1. Create command file in `.cursor/commands/`
2. Document usage and examples
3. Update this README

### Updating Hooks

When modifying hooks:
1. Update hook script in `.cursor/hooks/`
2. Test hook behavior
3. Update `.cursor/hooks.json` if needed
4. Update this README

---

## Troubleshooting

### Hooks Not Firing

1. Check `.cursor/hooks.json` syntax
2. Verify hook scripts are executable: `chmod +x .cursor/hooks/*.js`
3. Check Cursor Output → Hooks channel for errors
4. Restart Cursor

### Skills Not Working

1. Verify skill file exists in `.cursor/skills/`
2. Check frontmatter format
3. Restart Cursor
4. Try using full skill name

### Commands Not Found

1. Verify command file exists in `.cursor/commands/`
2. Check markdown format
3. Restart Cursor

---

## Contributing

When contributing to the AI layer:

1. **Rules:** Add rules for new conventions or constraints
2. **Skills:** Create skills for repeatable workflows
3. **Commands:** Add commands for quick actions
4. **Hooks:** Implement hooks for automated checks
5. **Documentation:** Update this README

---

## Resources

- [Cursor Documentation](https://docs.cursor.com/)
- [Cursor Hooks Guide](https://blog.gitbutler.com/cursor-hooks-deep-dive)
- [Project README](../README.md)
- [Verification Guide](../VERIFICATION.md)

---

**Last Updated:** 2026-04-22
