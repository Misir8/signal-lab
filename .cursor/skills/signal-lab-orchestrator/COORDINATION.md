# Subagent Coordination Prompts

This document contains the exact prompts used by the orchestrator to coordinate with subagents for each phase.

## Phase 1: PRD Analysis (fast model)

### Subagent: general-task-execution
### Model: fast
### Duration: ~2 minutes

```
Analyze this Signal Lab PRD and extract structured requirements.

PRD Content:
---
{prd_content}
---

Extract and structure:

1. **Requirements** (R1, R2, etc.):
   - ID (e.g., "R1")
   - Title
   - Description
   - Acceptance criteria (list)

2. **Features** to implement:
   - Feature names
   - Brief descriptions

3. **Technical Constraints**:
   - Stack requirements
   - Integration points
   - Performance requirements

4. **Success Metrics**:
   - How to measure completion
   - Quality criteria

Output as JSON:
{
  "requirements": [
    {
      "id": "R1",
      "title": "...",
      "description": "...",
      "acceptanceCriteria": ["...", "..."]
    }
  ],
  "features": ["feature1", "feature2"],
  "constraints": ["NestJS", "Prisma", "React"],
  "metrics": ["All tests pass", "Observability complete"]
}

Keep analysis concise and actionable.
```

---

## Phase 2: Codebase Scan (fast model)

### Subagent: context-gatherer
### Model: fast
### Duration: ~3 minutes

```
Scan Signal Lab codebase to understand current structure.

Focus on these directories:
- apps/core/src/
- apps/web/src/
- prisma/schema.prisma
- libs/
- .cursor/

Identify:

1. **Existing Modules** (apps/core/src/*):
   - Module names
   - Purpose
   - Structure (controllers, services, repositories)

2. **Current Patterns**:
   - Repository pattern usage
   - Service layer patterns
   - Controller patterns
   - DTO patterns

3. **Observability Setup**:
   - Metrics (Prometheus)
   - Logging (Loki)
   - Error tracking (Sentry)
   - Grafana dashboards

4. **Frontend Structure**:
   - Component organization
   - State management (TanStack Query)
   - Form handling (React Hook Form)
   - UI library (shadcn/ui)

5. **Database Schema**:
   - Existing Prisma models
   - Relations
   - Indexes

6. **Available Skills** (.cursor/skills/):
   - List of custom skills
   - Their purposes

Output as JSON:
{
  "modules": [
    {
      "name": "scenarios",
      "path": "apps/core/src/scenarios",
      "structure": ["controllers", "services", "repositories", "dtos"]
    }
  ],
  "patterns": {
    "backend": ["repository", "service", "controller"],
    "frontend": ["tanstack-query", "react-hook-form", "shadcn-ui"]
  },
  "observability": {
    "metrics": "Prometheus",
    "logs": "Loki",
    "errors": "Sentry",
    "dashboards": "Grafana"
  },
  "database": {
    "models": ["Scenario"],
    "orm": "Prisma"
  },
  "skills": ["observability-skill", "nestjs-module-skill", "..."]
}
```

---

## Phase 3: Planning (default model)

### Subagent: general-task-execution
### Model: default
### Duration: ~5 minutes

```
Create implementation plan for Signal Lab PRD.

Context:
- Requirements: {analysis.requirements}
- Current Modules: {codebase.modules}
- Constraints: {analysis.constraints}
- Available Skills: {codebase.skills}

Create a structured plan with:

1. **Implementation Phases**:
   - Phase name
   - Tasks in this phase
   - Dependencies on other phases
   - Estimated duration

2. **Dependency Graph**:
   - Which phases must complete before others
   - Parallel execution opportunities

3. **Risk Assessment**:
   - Potential blockers
   - Complex integrations
   - Unknown areas

4. **Integration Points**:
   - Where new code connects to existing
   - Which modules will be modified
   - Which patterns to follow

5. **Skill Utilization**:
   - Which Signal Lab skills to use
   - When to use each skill

Typical phase order for Signal Lab:
1. Database (Prisma schema + migrations)
2. Backend (NestJS services + controllers)
3. Frontend (React components + forms)
4. Observability (metrics + logs + Sentry)

Output as JSON:
{
  "phases": [
    {
      "name": "database",
      "tasks": ["Add model", "Create migration"],
      "dependencies": [],
      "estimatedMinutes": 15
    },
    {
      "name": "backend",
      "tasks": ["Create service", "Create controller"],
      "dependencies": ["database"],
      "estimatedMinutes": 30
    }
  ],
  "dependencies": {
    "backend": ["database"],
    "frontend": ["backend"],
    "observability": ["backend"]
  },
  "risks": [
    {
      "area": "integration",
      "description": "Complex state management",
      "mitigation": "Use existing patterns"
    }
  ],
  "integrationPoints": [
    {
      "module": "scenarios",
      "connection": "Add new endpoint to existing controller"
    }
  ],
  "skillUsage": {
    "database": "prisma-schema-skill",
    "backend": "nestjs-module-skill",
    "frontend": "react-component-skill",
    "observability": "observability-skill"
  }
}
```

---

## Phase 4: Decomposition (default model)

### Subagent: general-task-execution
### Model: default
### Duration: ~5 minutes

```
Decompose Signal Lab PRD requirements into atomic tasks.

Context:
- Requirements: {analysis.requirements}
- Plan: {planning.phases}
- Existing Patterns: {codebase.patterns}
- Available Skills: {codebase.skills}

For each requirement, create atomic tasks that:
1. Take 5-10 minutes to complete
2. Have clear acceptance criteria
3. Use existing Signal Lab skills where possible
4. Follow Signal Lab conventions (.cursor/rules/)
5. Are marked as "fast" (80%) or "default" (20%) model

Task Categories:
- **database**: Prisma schema changes, migrations
- **backend**: NestJS services, controllers, DTOs
- **frontend**: React components, forms, API integration
- **observability**: Metrics, logs, Sentry integration

Model Selection Rules:
- **fast model** (complexity: low):
  * Add field to Prisma schema
  * Create DTO with validation
  * Create simple endpoint
  * Add metric or log statement
  * Create UI component without complex logic
  * Add observability to existing code

- **default model** (complexity: medium/high):
  * Architecture planning
  * Complex business logic
  * Multi-system integration
  * Review with trade-off analysis

Output as JSON:
{
  "tasks": [
    {
      "id": "task-001",
      "title": "Add Notification model to Prisma schema",
      "description": "Add Notification model with fields: id, userId, message, type, read, createdAt",
      "type": "database",
      "complexity": "low",
      "model": "fast",
      "skill": "prisma-schema-skill",
      "estimatedMinutes": 5,
      "dependencies": [],
      "acceptanceCriteria": [
        "Model added to schema.prisma",
        "Fields match requirements",
        "Relations defined correctly"
      ],
      "files": ["prisma/schema.prisma"]
    },
    {
      "id": "task-002",
      "title": "Create migration for Notification model",
      "description": "Generate and apply Prisma migration",
      "type": "database",
      "complexity": "low",
      "model": "fast",
      "skill": "prisma-schema-skill",
      "estimatedMinutes": 3,
      "dependencies": ["task-001"],
      "acceptanceCriteria": [
        "Migration file created",
        "Migration applied successfully",
        "Database schema updated"
      ],
      "files": ["prisma/migrations/*"]
    }
  ],
  "summary": {
    "totalTasks": 12,
    "fastTasks": 10,
    "defaultTasks": 2,
    "estimatedDuration": 90
  }
}
```

---

## Phase 5: Implementation - Task Execution

### For Each Task

#### Fast Model Task Example

**Subagent**: general-task-execution
**Model**: fast

```
Execute this Signal Lab task:

Task: {task.title}
Type: {task.type}
Complexity: {task.complexity}

Description:
{task.description}

Acceptance Criteria:
{task.acceptanceCriteria.map(c => `- ${c}`).join('\n')}

Context:
- Existing code: {relevantFiles}
- Patterns to follow: {patterns}
- Skill to use: @{task.skill}

Files to modify:
{task.files.join('\n')}

Instructions:
1. Use @{task.skill} if specified
2. Follow Signal Lab conventions (.cursor/rules/)
3. Add observability (logs, metrics) where applicable
4. Keep changes minimal and focused
5. Validate against acceptance criteria

Execute the task and report completion.
```

#### Default Model Task Example

**Subagent**: context-gatherer
**Model**: default

```
Execute this complex Signal Lab task:

Task: {task.title}
Type: {task.type}
Complexity: {task.complexity}

Description:
{task.description}

Acceptance Criteria:
{task.acceptanceCriteria.map(c => `- ${c}`).join('\n')}

Context:
- Existing modules: {relevantModules}
- Integration points: {integrationPoints}
- Patterns to follow: {patterns}

This task requires:
- Understanding existing architecture
- Making design decisions
- Considering trade-offs
- Ensuring proper integration

Instructions:
1. Analyze existing code structure
2. Design the solution
3. Implement following Signal Lab patterns
4. Add comprehensive observability
5. Validate integration points
6. Document any architectural decisions

Execute the task and report completion with rationale.
```

---

## Phase 6: Review - Domain Review

### For Each Domain (database, backend, frontend, observability)

**Subagent**: general-task-execution
**Model**: fast (readonly)

```
Review {domain} implementation for Signal Lab.

Files Changed:
{changedFiles.join('\n')}

Requirements:
{relevantRequirements}

Acceptance Criteria:
{acceptanceCriteria}

Check the following:

1. **Signal Lab Conventions** (.cursor/rules/):
   - Follows code-conventions.md
   - Follows {domain}-patterns.md
   - Follows observability-guardrails.md

2. **Observability**:
   - Has structured logging (entry, exit, error)
   - Has metrics (counters, histograms)
   - Has Sentry integration for errors
   - No sensitive data in logs

3. **Acceptance Criteria**:
   - All criteria met
   - No partial implementations

4. **Code Quality**:
   - No TypeScript errors
   - Follows naming conventions
   - Proper error handling
   - Tests would pass (if applicable)

5. **No Regressions**:
   - Existing functionality not broken
   - Integrates cleanly with existing code

For each check, provide:
- status: "pass" or "fail"
- feedback: specific issues if failed
- suggestions: how to fix if failed

Output as JSON:
{
  "domain": "{domain}",
  "passed": true/false,
  "checks": [
    {
      "name": "Signal Lab Conventions",
      "status": "pass",
      "feedback": ""
    },
    {
      "name": "Observability",
      "status": "fail",
      "feedback": "Missing metrics in service method",
      "suggestion": "Add this.metrics.incrementCounter(...)"
    }
  ],
  "overallFeedback": "Summary of review",
  "requiresReimplementation": false
}

Be thorough but concise. Focus on actionable feedback.
```

---

## Phase 7: Report Generation

**Subagent**: general-task-execution
**Model**: fast

```
Generate completion report for Signal Lab PRD execution.

Context:
- Execution ID: {context.executionId}
- PRD: {context.prdPath}
- Duration: {totalDuration} minutes
- Tasks: {completedTasks} completed, {failedTasks} failed

Phase Results:
{JSON.stringify(context.phases, null, 2)}

Task Results:
{JSON.stringify(context.tasks, null, 2)}

Metrics:
{JSON.stringify(context.metrics, null, 2)}

Generate a comprehensive report with:

1. **Executive Summary**:
   - Overall status (completed/partial/failed)
   - Key achievements
   - Duration and efficiency

2. **Task Breakdown**:
   - Completed tasks (with ✓)
   - Failed tasks (with ✗ and reason)
   - Retried tasks

3. **Domain Status**:
   - Database: status
   - Backend: status
   - Frontend: status
   - Observability: status

4. **Model Usage**:
   - Fast model calls
   - Default model calls
   - Token usage
   - Efficiency metrics

5. **Next Steps**:
   - Manual fixes needed
   - Verification steps
   - Follow-up tasks

6. **Verification Commands**:
   - @health-check
   - @check-obs {feature}
   - @observability-review-skill

Format as markdown for console output.
```

---

## Error Handling Prompts

### Task Retry with Feedback

```
Retry this Signal Lab task with feedback from previous attempt.

Original Task: {task.title}
Previous Attempt Failed: {failureReason}

Feedback:
{feedback}

Instructions:
1. Review the feedback carefully
2. Address the specific issues mentioned
3. Follow Signal Lab conventions
4. Validate against acceptance criteria
5. Report completion

Execute the task with corrections.
```

### Domain Reimplementation

```
Reimplement {domain} for Signal Lab based on review feedback.

Original Implementation: {files}
Review Feedback: {reviewFeedback}

Issues to Fix:
{issues.map(i => `- ${i}`).join('\n')}

Instructions:
1. Address each issue specifically
2. Maintain existing functionality
3. Follow Signal Lab patterns
4. Add missing observability
5. Validate all acceptance criteria

Reimplement and report completion.
```

---

## Coordination Notes

### Subagent Selection
- **general-task-execution**: Fast, simple tasks (80%+)
- **context-gatherer**: Complex analysis, architecture decisions (20%)
- **custom-agent-creator**: Only for creating new agents (rare)

### Context Passing
- Always include relevant context from previous phases
- Keep prompts focused and actionable
- Reference Signal Lab conventions explicitly
- Provide clear acceptance criteria

### State Management
- Update context.json after each phase
- Save phase results to phases/*.json
- Log all subagent calls to logs/subagent-calls.log
- Create checkpoints after each phase

### Error Recovery
- Retry failed tasks up to 3 times
- Provide specific feedback on retry
- Don't block other tasks on failure
- Mark failed tasks but continue execution
