# Command: run-prd

## Purpose
Execute a PRD (Product Requirements Document) by breaking it down into tasks and implementing them systematically.

## Usage
```
@run-prd <prd-file-path>
```

Example:
```
@run-prd docs/PRD-004-user-authentication.md
@run-prd PRD-005-notifications.md
```

## What It Does
1. Parses PRD document
2. Extracts requirements and acceptance criteria
3. Creates implementation plan
4. Executes tasks in order
5. Validates each task against acceptance criteria
6. Generates completion report

## PRD Structure Expected

```markdown
# PRD XXX — Feature Name

## Goal
Brief description of what we're building and why.

## Requirements

### R1. Requirement Name
Description of requirement.

**Acceptance Criteria:**
- [ ] Criterion 1
- [ ] Criterion 2

### R2. Another Requirement
...

## Technical Constraints
- Constraint 1
- Constraint 2

## Success Metrics
- Metric 1
- Metric 2
```

## Steps

### 1. Parse PRD

Read and extract:
- **Goal**: What are we building?
- **Requirements**: What must be implemented?
- **Acceptance Criteria**: How do we verify success?
- **Technical Constraints**: What are the limitations?

### 2. Create Implementation Plan

Break down requirements into tasks:

```markdown
## Implementation Plan

### Phase 1: Backend
- [ ] Task 1.1: Create Prisma schema
- [ ] Task 1.2: Generate migration
- [ ] Task 1.3: Create repository
- [ ] Task 1.4: Create service
- [ ] Task 1.5: Create controller
- [ ] Task 1.6: Add observability

### Phase 2: Frontend
- [ ] Task 2.1: Create API client
- [ ] Task 2.2: Create components
- [ ] Task 2.3: Add forms
- [ ] Task 2.4: Add error handling

### Phase 3: Testing
- [ ] Task 3.1: Unit tests
- [ ] Task 3.2: Integration tests
- [ ] Task 3.3: E2E tests

### Phase 4: Documentation
- [ ] Task 4.1: Update API docs
- [ ] Task 4.2: Update README
- [ ] Task 4.3: Create verification guide
```

### 3. Execute Tasks

For each task:

#### Backend Tasks
```bash
# 1. Schema changes
@prisma-schema-skill

# 2. Create module
@nestjs-module-skill

# 3. Add endpoint
@add-endpoint <module> <method> <path> <description>

# 4. Add observability
@observability-skill

# 5. Check observability
@check-obs <feature-name>
```

#### Frontend Tasks
```bash
# 1. Create component
@react-component-skill

# 2. Add form
# Use React Hook Form + Zod

# 3. Add data fetching
# Use TanStack Query

# 4. Add error handling
# Use toast notifications
```

#### Testing Tasks
```bash
# 1. Run tests
npm test

# 2. Check coverage
npm run test:coverage

# 3. E2E tests
npm run test:e2e
```

### 4. Validate Against Acceptance Criteria

For each requirement, check acceptance criteria:

```markdown
### R1. User Authentication

**Acceptance Criteria:**
- [x] Users can register with email/password
- [x] Users can login
- [x] JWT tokens issued on login
- [x] Protected routes require authentication
- [x] Logout clears session
- [x] Passwords hashed with bcrypt
- [x] Login attempts logged
- [x] Failed login metrics tracked
```

### 5. Run Health Checks

```bash
# Check system health
@health-check

# Check observability
@check-obs <feature-name>

# Run E2E test
./scripts/e2e-test.sh
```

### 6. Generate Completion Report

```markdown
# PRD XXX Implementation Report

## Summary
- **PRD**: PRD-XXX Feature Name
- **Status**: ✅ Complete / ⚠️ Partial / ❌ Incomplete
- **Duration**: X hours
- **Completion Date**: YYYY-MM-DD

## Requirements Status

### R1. Requirement Name
- **Status**: ✅ Complete
- **Files Changed**:
  - `apps/core/src/feature/...`
  - `apps/web/src/components/...`
- **Acceptance Criteria**: 5/5 met

### R2. Another Requirement
- **Status**: ✅ Complete
- **Files Changed**: ...
- **Acceptance Criteria**: 3/3 met

## Technical Implementation

### Backend
- Created `Feature` model in Prisma
- Implemented CRUD operations
- Added observability (logs, metrics, Sentry)
- Created 5 endpoints

### Frontend
- Created 3 components
- Implemented form with validation
- Added TanStack Query integration
- Added error handling

### Testing
- Unit tests: 15 tests, 85% coverage
- Integration tests: 5 tests
- E2E tests: 3 scenarios

## Observability

### Metrics Added
- `feature_operations_total` (counter)
- `feature_operation_duration_ms` (histogram)

### Logs
- Entry/exit logging for all operations
- Error logging with context
- Structured JSON format

### Dashboard
- Added 4 panels to Grafana dashboard
- Request rate, error rate, duration, logs

## Verification

### Manual Testing
- [x] Feature works as expected
- [x] Error handling works
- [x] UI is responsive
- [x] Forms validate correctly

### Automated Testing
- [x] All tests pass
- [x] No linting errors
- [x] No type errors
- [x] Coverage > 80%

### Observability
- [x] Logs appear in Loki
- [x] Metrics appear in Prometheus
- [x] Dashboard shows data
- [x] Errors tracked in Sentry

## Issues Encountered
1. Issue 1: Description and resolution
2. Issue 2: Description and resolution

## Recommendations
1. Recommendation 1
2. Recommendation 2

## Next Steps
1. Deploy to staging
2. Run smoke tests
3. Monitor metrics
4. Deploy to production
```

## Example: Running PRD-003

```bash
# 1. Read PRD
cat docs/PRD-003-signal-lab-cursor-ai-layer.md

# 2. Create implementation plan
# Phase 1: Rules
# Phase 2: Skills
# Phase 3: Commands

# 3. Execute Phase 1: Rules
# Create .cursor/rules/stack-constraints.md
# Create .cursor/rules/observability-guardrails.md
# Create .cursor/rules/prisma-patterns.md
# Create .cursor/rules/frontend-patterns.md
# Create .cursor/rules/error-handling.md

# 4. Execute Phase 2: Skills
# Create .cursor/skills/observability-skill.md
# Create .cursor/skills/nestjs-module-skill.md
# Create .cursor/skills/react-component-skill.md
# Create .cursor/skills/prisma-schema-skill.md
# Create .cursor/skills/observability-review-skill.md

# 5. Execute Phase 3: Commands
# Create .cursor/commands/add-endpoint.md
# Create .cursor/commands/check-obs.md
# Create .cursor/commands/health-check.md
# Create .cursor/commands/run-prd.md

# 6. Validate
# Check all files exist
ls -la .cursor/rules/
ls -la .cursor/skills/
ls -la .cursor/commands/

# 7. Test
# Try using a command
@check-obs scenario

# 8. Generate report
# Document what was created and verified
```

## Task Execution Patterns

### Pattern 1: Database Change
```bash
1. Update Prisma schema
2. Create migration
3. Update repository
4. Update service
5. Update DTOs
6. Test locally
```

### Pattern 2: New Endpoint
```bash
1. Define DTO
2. Implement service method
3. Add controller endpoint
4. Add observability
5. Add tests
6. Update Swagger docs
```

### Pattern 3: New UI Feature
```bash
1. Create component
2. Add API client method
3. Integrate TanStack Query
4. Add form (if needed)
5. Add error handling
6. Style with Tailwind
7. Test in browser
```

### Pattern 4: Observability
```bash
1. Add logging (entry, exit, error)
2. Add metrics (counter, histogram)
3. Add Sentry integration
4. Update Grafana dashboard
5. Test locally
6. Verify in monitoring tools
```

## Validation Checklist

Before marking PRD as complete:

### Code Quality
- [ ] No TypeScript errors
- [ ] No ESLint warnings
- [ ] Code follows conventions
- [ ] All tests pass
- [ ] Coverage > 80%

### Functionality
- [ ] All requirements implemented
- [ ] All acceptance criteria met
- [ ] Manual testing passed
- [ ] E2E tests pass

### Observability
- [ ] Logging complete
- [ ] Metrics instrumented
- [ ] Error tracking configured
- [ ] Dashboard updated
- [ ] Verified in monitoring tools

### Documentation
- [ ] API docs updated
- [ ] README updated
- [ ] Verification guide created
- [ ] Comments added for complex logic

### Deployment Readiness
- [ ] Environment variables documented
- [ ] Migrations tested
- [ ] Rollback plan exists
- [ ] Monitoring alerts configured

## Common Patterns

### Breaking Down Large PRDs

For PRDs with 10+ requirements:
1. Group related requirements
2. Identify dependencies
3. Create phases (backend → frontend → testing)
4. Implement incrementally
5. Validate after each phase

### Handling Blockers

If stuck on a requirement:
1. Document the blocker
2. Identify alternatives
3. Consult with team
4. Update PRD with decision
5. Continue with other requirements

### Iterative Implementation

For complex features:
1. Implement minimal version first
2. Validate with acceptance criteria
3. Add enhancements iteratively
4. Test after each iteration
5. Refactor as needed

## Related
- `.cursor/skills/` - Implementation skills
- `.cursor/commands/` - Execution commands
- `.cursor/rules/` - Coding standards
- `docs/` - PRD documents
