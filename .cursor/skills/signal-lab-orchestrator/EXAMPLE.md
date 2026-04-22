# Signal Lab Orchestrator - Usage Example

This document shows a complete example of using the orchestrator to implement a PRD.

## Example PRD: Notification System

```markdown
# PRD 005 — Signal Lab: Notification System

## Goal
Add notification system to Signal Lab for alerting users about scenario completion.

## Requirements

### R1. Database Schema
Add Notification model to store notifications.

**Acceptance Criteria:**
- [ ] Notification model in Prisma schema
- [ ] Migration created and applied
- [ ] Relations to User model (if exists)

### R2. Backend API
Create API endpoints for notifications.

**Acceptance Criteria:**
- [ ] POST /api/notifications - Create notification
- [ ] GET /api/notifications - List notifications
- [ ] PATCH /api/notifications/:id/read - Mark as read
- [ ] Proper observability (logs, metrics)

### R3. Frontend UI
Display notifications in UI.

**Acceptance Criteria:**
- [ ] Notification bell icon in header
- [ ] Notification list dropdown
- [ ] Mark as read functionality
- [ ] Real-time updates (polling)

### R4. Integration
Trigger notifications on scenario completion.

**Acceptance Criteria:**
- [ ] Notification created when scenario completes
- [ ] Includes scenario details
- [ ] Proper error handling

## Technical Constraints
- Use existing Signal Lab stack (NestJS, Prisma, React)
- Follow observability patterns
- Use shadcn/ui for UI components
```

## Execution Walkthrough

### Step 1: Start Orchestrator

```bash
# In Cursor chat
@signal-lab-orchestrator docs/PRD-005-notifications.md
```

**Orchestrator Response:**
```
Starting Signal Lab PRD Orchestrator...

Execution ID: 2026-04-22-15-30
PRD: docs/PRD-005-notifications.md
Working Directory: .execution/2026-04-22-15-30

Phase 1/7: PRD Analysis (fast model)
Analyzing PRD structure...
```

### Step 2: Phase 1 - Analysis

**Subagent Call** (general-task-execution, fast):
```
Analyzing PRD...

Extracted:
- 4 requirements (R1-R4)
- 3 features (database, api, ui)
- Constraints: NestJS, Prisma, React, shadcn/ui
- 12 acceptance criteria total
```

**Context Update:**
```json
{
  "executionId": "2026-04-22-15-30",
  "currentPhase": "codebase",
  "phases": {
    "analysis": {
      "status": "completed",
      "completedAt": "2026-04-22T15:32:00Z",
      "model": "fast",
      "result": {
        "requirements": [
          {
            "id": "R1",
            "title": "Database Schema",
            "acceptanceCriteria": [
              "Notification model in Prisma schema",
              "Migration created and applied",
              "Relations to User model"
            ]
          }
        ]
      }
    }
  }
}
```

### Step 3: Phase 2 - Codebase Scan

**Subagent Call** (context-gatherer, fast):
```
Scanning Signal Lab codebase...

Found:
- Existing modules: scenarios, observability
- Patterns: repository, service, controller
- Observability: Prometheus, Loki, Sentry, Grafana
- Frontend: TanStack Query, React Hook Form, shadcn/ui
- Database: Scenario model exists
- Skills: 5 custom skills available
```

**Context Update:**
```json
{
  "phases": {
    "codebase": {
      "status": "completed",
      "completedAt": "2026-04-22T15:35:00Z",
      "model": "fast",
      "result": {
        "modules": ["scenarios", "observability"],
        "patterns": ["repository", "service", "controller"],
        "skills": [
          "observability-skill",
          "nestjs-module-skill",
          "react-component-skill",
          "prisma-schema-skill"
        ]
      }
    }
  }
}
```

### Step 4: Phase 3 - Planning

**Subagent Call** (general-task-execution, default):
```
Creating implementation plan...

Plan:
1. Database Phase (15 min)
   - Add Notification model
   - Create migration
   
2. Backend Phase (30 min)
   - Create NotificationModule
   - Implement service layer
   - Add API endpoints
   - Add observability
   
3. Frontend Phase (25 min)
   - Create notification components
   - Add API integration
   - Implement UI interactions
   
4. Integration Phase (10 min)
   - Hook into scenario completion
   - Test end-to-end

Dependencies:
- Backend depends on Database
- Frontend depends on Backend
- Integration depends on Backend

Estimated Total: 80 minutes
```

### Step 5: Phase 4 - Decomposition

**Subagent Call** (general-task-execution, default):
```
Decomposing into atomic tasks...

Created 14 tasks:
- 12 fast model tasks (86%)
- 2 default model tasks (14%)

Task breakdown:
Database (3 tasks, 15 min):
  - task-001: Add Notification model (fast, 5 min)
  - task-002: Create migration (fast, 3 min)
  - task-003: Apply migration (fast, 2 min)

Backend (6 tasks, 30 min):
  - task-004: Create NotificationModule (fast, 5 min)
  - task-005: Create NotificationRepository (fast, 5 min)
  - task-006: Create NotificationService (default, 10 min)
  - task-007: Create NotificationController (fast, 5 min)
  - task-008: Add observability (fast, 3 min)
  - task-009: Create DTOs (fast, 2 min)

Frontend (4 tasks, 25 min):
  - task-010: Create NotificationBell component (fast, 8 min)
  - task-011: Create NotificationList component (fast, 8 min)
  - task-012: Add API client methods (fast, 4 min)
  - task-013: Integrate with header (fast, 5 min)

Integration (1 task, 10 min):
  - task-014: Hook into scenario completion (default, 10 min)
```

**Context Update:**
```json
{
  "tasks": [
    {
      "id": "task-001",
      "title": "Add Notification model to Prisma schema",
      "type": "database",
      "complexity": "low",
      "model": "fast",
      "skill": "prisma-schema-skill",
      "estimatedMinutes": 5,
      "dependencies": [],
      "acceptanceCriteria": [
        "Model added to schema.prisma",
        "Fields: id, userId, message, type, read, createdAt",
        "Relations defined"
      ],
      "files": ["prisma/schema.prisma"]
    }
  ],
  "totalTasks": 14,
  "fastTasks": 12,
  "defaultTasks": 2
}
```

### Step 6: Phase 5 - Implementation

**Task Execution Progress:**

```
Phase 5/7: Implementation (mixed models)
Executing 14 tasks in dependency order...

Group 1 (no dependencies):
  ✓ task-001: Add Notification model (fast, 4 min)
  
Group 2 (depends on task-001):
  ✓ task-002: Create migration (fast, 3 min)
  
Group 3 (depends on task-002):
  ✓ task-003: Apply migration (fast, 2 min)
  
Group 4 (depends on task-003):
  ✓ task-004: Create NotificationModule (fast, 5 min)
  ✓ task-005: Create NotificationRepository (fast, 4 min)
  ✓ task-009: Create DTOs (fast, 2 min)
  
Group 5 (depends on task-004, task-005):
  ✓ task-006: Create NotificationService (default, 12 min)
  
Group 6 (depends on task-006):
  ✓ task-007: Create NotificationController (fast, 6 min)
  ✓ task-008: Add observability (fast, 3 min)
  
Group 7 (depends on task-007):
  ✓ task-012: Add API client methods (fast, 4 min)
  
Group 8 (depends on task-012):
  ✓ task-010: Create NotificationBell component (fast, 9 min)
  ✓ task-011: Create NotificationList component (fast, 8 min)
  ✓ task-013: Integrate with header (fast, 5 min)
  
Group 9 (depends on task-006):
  ✓ task-014: Hook into scenario completion (default, 11 min)

Progress: 14/14 tasks completed (100%)
Duration: 78 minutes
```

**Example Task Execution (task-006):**

**Subagent Call** (general-task-execution, default):
```
Executing: Create NotificationService

Using @nestjs-module-skill patterns...

Created:
- apps/core/src/notifications/services/notification.service.ts
- Implements: create, findAll, markAsRead
- Includes: LoggerService, MetricsService
- Observability: logs at entry/exit/error, metrics for operations
- Error handling: proper exceptions, Sentry integration

Validation:
✓ Service follows Signal Lab patterns
✓ Repository pattern used
✓ Observability complete
✓ Error handling proper
✓ TypeScript types correct

Task completed successfully.
```

### Step 7: Phase 6 - Review

**Domain Reviews:**

```
Phase 6/7: Review (fast model, readonly)

Reviewing Database domain...
✓ Prisma schema follows conventions
✓ Migration applied successfully
✓ Relations correct
Database: PASS

Reviewing Backend domain...
✓ Module structure correct
✓ Repository pattern used
✓ Service has observability
✓ Controller has proper decorators
✓ DTOs have validation
Backend: PASS

Reviewing Frontend domain...
✓ Components use shadcn/ui
✓ TanStack Query integration
✓ Proper error handling
✓ Responsive design
Frontend: PASS

Reviewing Observability domain...
✓ Structured logging present
✓ Metrics instrumented
✓ Sentry integration
✓ No sensitive data in logs
Observability: PASS

All domains passed review!
```

### Step 8: Phase 7 - Report

**Final Report:**

```
═══════════════════════════════════════════════════════════
Signal Lab PRD Execution — COMPLETED
═══════════════════════════════════════════════════════════

Execution ID: 2026-04-22-15-30
PRD: docs/PRD-005-notifications.md
Duration: 85 minutes
Started: 2026-04-22T15:30:00Z
Completed: 2026-04-22T16:55:00Z

───────────────────────────────────────────────────────────
TASKS SUMMARY
───────────────────────────────────────────────────────────
Total: 14 tasks
Completed: 14 tasks (100%)
Failed: 0 tasks
Retried: 0 tasks

───────────────────────────────────────────────────────────
MODEL USAGE
───────────────────────────────────────────────────────────
Fast model: 12 calls (86%)
Default model: 2 calls (14%)
Token usage: 12,450 tokens (main chat: 3,200, subagents: 9,250)

───────────────────────────────────────────────────────────
COMPLETED TASKS
───────────────────────────────────────────────────────────
Database:
  ✓ Add Notification model to Prisma schema
  ✓ Create migration for Notification model
  ✓ Apply migration

Backend:
  ✓ Create NotificationModule
  ✓ Create NotificationRepository
  ✓ Create NotificationService
  ✓ Create NotificationController
  ✓ Add observability to notification endpoints
  ✓ Create notification DTOs

Frontend:
  ✓ Create NotificationBell component
  ✓ Create NotificationList component
  ✓ Add API client methods for notifications
  ✓ Integrate notification bell with header

Integration:
  ✓ Hook notifications into scenario completion

───────────────────────────────────────────────────────────
DOMAIN STATUS
───────────────────────────────────────────────────────────
✓ Database: All models and migrations complete
✓ Backend: All endpoints and services complete
✓ Frontend: All components and integration complete
✓ Observability: Metrics, logs, and Sentry complete

───────────────────────────────────────────────────────────
REQUIREMENTS STATUS
───────────────────────────────────────────────────────────
✓ R1. Database Schema (3/3 criteria met)
✓ R2. Backend API (4/4 criteria met)
✓ R3. Frontend UI (4/4 criteria met)
✓ R4. Integration (3/3 criteria met)

───────────────────────────────────────────────────────────
FILES CREATED/MODIFIED
───────────────────────────────────────────────────────────
Database:
  - prisma/schema.prisma
  - prisma/migrations/20260422153500_add_notifications/

Backend:
  - apps/core/src/notifications/notification.module.ts
  - apps/core/src/notifications/services/notification.service.ts
  - apps/core/src/notifications/repositories/notification.repository.ts
  - apps/core/src/notifications/controllers/notification.controller.ts
  - apps/core/src/notifications/dtos/notification.dtos.ts

Frontend:
  - apps/web/src/components/notification-bell.tsx
  - apps/web/src/components/notification-list.tsx
  - apps/web/src/lib/api.ts (modified)
  - apps/web/src/app/layout.tsx (modified)

───────────────────────────────────────────────────────────
NEXT STEPS
───────────────────────────────────────────────────────────
1. Verify implementation:
   @health-check

2. Check observability:
   @check-obs notifications

3. Test endpoints:
   curl -X POST http://localhost:3001/api/v1/core/api/notifications
   curl http://localhost:3001/api/v1/core/api/notifications

4. View in UI:
   http://localhost:3000

5. Check metrics:
   http://localhost:3001/api/v1/core/metrics | grep notification

6. Review in Grafana:
   http://localhost:3100

───────────────────────────────────────────────────────────
EXECUTION DETAILS
───────────────────────────────────────────────────────────
Context file: .execution/2026-04-22-15-30/context.json
Logs: .execution/2026-04-22-15-30/logs/
Phase results: .execution/2026-04-22-15-30/phases/

═══════════════════════════════════════════════════════════
✓ PRD EXECUTION COMPLETED SUCCESSFULLY
═══════════════════════════════════════════════════════════
```

## Resume Example

If execution was interrupted at task 8:

```bash
# In Cursor chat
@signal-lab-orchestrator --resume .execution/2026-04-22-15-30
```

**Orchestrator Response:**
```
Resuming Signal Lab PRD Orchestrator...

Execution ID: 2026-04-22-15-30
Current Phase: implementation
Progress: 8/14 tasks completed (57%)

Resuming from task-009...

Remaining tasks:
  - task-009: Create DTOs (fast, 2 min)
  - task-010: Create NotificationBell component (fast, 8 min)
  - task-011: Create NotificationList component (fast, 8 min)
  - task-012: Add API client methods (fast, 4 min)
  - task-013: Integrate with header (fast, 5 min)
  - task-014: Hook into scenario completion (default, 10 min)

Continuing execution...
```

## Status Check Example

```bash
# In Cursor chat
@signal-lab-orchestrator --status .execution/2026-04-22-15-30
```

**Response:**
```
Signal Lab PRD Orchestrator Status

Execution ID: 2026-04-22-15-30
PRD: docs/PRD-005-notifications.md
Status: in_progress
Current Phase: implementation

Progress: 8/14 tasks (57%)
Duration: 45 minutes elapsed

Phase Status:
  ✓ Phase 1: Analysis (completed)
  ✓ Phase 2: Codebase Scan (completed)
  ✓ Phase 3: Planning (completed)
  ✓ Phase 4: Decomposition (completed)
  🔄 Phase 5: Implementation (in progress)
  ⏳ Phase 6: Review (pending)
  ⏳ Phase 7: Report (pending)

Recent Activity:
  [15:52] Completed task-008: Add observability
  [15:50] Completed task-007: Create NotificationController
  [15:45] Completed task-006: Create NotificationService

Next Task: task-009 (Create DTOs)
```

## Integration with Other Commands

```bash
# After orchestrator completes
@health-check
# ✓ All services healthy

@check-obs notifications
# ✓ Observability complete
# ✓ Logging present
# ✓ Metrics instrumented
# ✓ Sentry integration

@observability-review-skill
# ✓ All checks passed
```

## Execution Artifacts

### Context File (.execution/2026-04-22-15-30/context.json)
Complete state of execution, resumable at any point.

### Phase Results (.execution/2026-04-22-15-30/phases/)
- `1-analysis.json` - Parsed requirements
- `2-codebase.json` - Codebase structure
- `3-planning.json` - Implementation plan
- `4-decomposition.json` - Task breakdown
- `5-implementation.json` - Execution results
- `6-review.json` - Review results
- `7-report.json` - Final report

### Logs (.execution/2026-04-22-15-30/logs/)
- `orchestrator.log` - Main orchestrator log
- `subagent-calls.log` - All subagent interactions

## Success Metrics

✅ **Context Economy**
- Main chat: 3,200 tokens (21% of 15k limit)
- Subagents: 9,250 tokens (heavy lifting)
- Total: 12,450 tokens

✅ **Model Optimization**
- Fast model: 86% of tasks
- Default model: 14% of tasks
- Efficiency: High

✅ **Atomic Decomposition**
- Average task duration: 6 minutes
- All tasks < 15 minutes
- Clear acceptance criteria

✅ **Resumability**
- Can resume from any phase
- State persisted in files
- No data loss on interruption

✅ **Quality**
- All requirements met
- All domains passed review
- Observability complete
- No failed tasks
