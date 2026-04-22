---
name: Signal Lab PRD Orchestrator
description: Execute PRD through 7-phase pipeline with fast/default model optimization and state persistence
---

# Signal Lab PRD Orchestrator

## Purpose
Execute a PRD through structured pipeline optimized for Signal Lab project with minimal context usage and smart model selection.

## When to Use
- Implementing a complete PRD for Signal Lab
- Need to minimize main chat context (~15k tokens)
- Want 80%+ tasks executed by fast models
- Require resumability after interruptions
- Need atomic task decomposition

## Pipeline Overview

```
PRD Input
    ↓
Phase 1: PRD Analysis (fast)
    ↓
Phase 2: Codebase Scan (fast)
    ↓
Phase 3: Planning (default)
    ↓
Phase 4: Decomposition (default)
    ↓
Phase 5: Implementation (80% fast, 20% default)
    ↓
Phase 6: Review (fast, readonly)
    ↓
Phase 7: Report (fast)
    ↓
Completion Report
```

## Execution Directory Structure

```
.execution/
└── 2026-04-22-14-30/
    ├── context.json          # Main state file
    ├── prd.md               # Original PRD
    ├── phases/
    │   ├── 1-analysis.json
    │   ├── 2-codebase.json
    │   ├── 3-planning.json
    │   ├── 4-decomposition.json
    │   ├── 5-implementation.json
    │   ├── 6-review.json
    │   └── 7-report.json
    ├── tasks/
    │   ├── task-001.json
    │   ├── task-002.json
    │   └── ...
    └── logs/
        ├── orchestrator.log
        └── subagent-calls.log
```

## Context File Schema

```json
{
  "executionId": "2026-04-22-14-30",
  "prdPath": "docs/PRD-005-notifications.md",
  "status": "in_progress",
  "currentPhase": "implementation",
  "startedAt": "2026-04-22T14:30:00Z",
  "phases": {
    "analysis": {
      "status": "completed",
      "completedAt": "2026-04-22T14:32:00Z",
      "model": "fast",
      "result": {
        "requirements": ["R1", "R2", "R3"],
        "features": ["notifications", "email", "push"],
        "constraints": ["NestJS", "Prisma", "React"]
      }
    },
    "codebase": {
      "status": "completed",
      "completedAt": "2026-04-22T14:35:00Z",
      "model": "fast",
      "result": {
        "modules": ["scenarios", "observability"],
        "patterns": ["repository", "service", "controller"]
      }
    },
    "planning": {
      "status": "completed",
      "completedAt": "2026-04-22T14:40:00Z",
      "model": "default",
      "result": {
        "phases": ["database", "backend", "frontend"],
        "dependencies": {"backend": ["database"], "frontend": ["backend"]}
      }
    },
    "decomposition": {
      "status": "completed",
      "completedAt": "2026-04-22T14:45:00Z",
      "model": "default",
      "result": {
        "totalTasks": 12,
        "fastTasks": 10,
        "defaultTasks": 2
      }
    },
    "implementation": {
      "status": "in_progress",
      "model": "mixed",
      "completedTasks": 8,
      "totalTasks": 12,
      "failedTasks": 0
    },
    "review": {
      "status": "pending"
    },
    "report": {
      "status": "pending"
    }
  },
  "signal": 42,
  "tasks": [
    {
      "id": "task-001",
      "title": "Add Notification model to Prisma schema",
      "type": "database",
      "complexity": "low",
      "model": "fast",
      "status": "completed",
      "skill": "prisma-schema-skill",
      "estimatedMinutes": 5,
      "dependencies": []
    },
    {
      "id": "task-002",
      "title": "Create migration for Notification model",
      "type": "database",
      "complexity": "low",
      "model": "fast",
      "status": "completed",
      "skill": "prisma-schema-skill",
      "estimatedMinutes": 3,
      "dependencies": ["task-001"]
    }
  ],
  "metrics": {
    "totalDuration": 0,
    "fastModelCalls": 0,
    "defaultModelCalls": 0,
    "tokenUsage": {
      "mainChat": 0,
      "subAgents": 0
    }
  }
}
```

## Phase Definitions

### Phase 1: PRD Analysis (fast model)
**Goal**: Parse PRD into structured requirements

**Input**: PRD document text
**Output**: `phases/1-analysis.json`
**Model**: fast
**Duration**: ~2 minutes

**Subagent Prompt**:
```
Analyze this PRD and extract:

1. Requirements (R1, R2, etc.) with descriptions
2. Features to implement
3. Technical constraints
4. Acceptance criteria
5. Success metrics

PRD:
{prd_content}

Output structured JSON with:
- requirements: array of {id, title, description, acceptanceCriteria}
- features: array of feature names
- constraints: array of technical constraints
- metrics: array of success metrics

Keep analysis concise and focused on actionable items.
```

### Phase 2: Codebase Scan (fast model)
**Goal**: Understand current Signal Lab structure

**Input**: Project directory
**Output**: `phases/2-codebase.json`
**Model**: fast (context-gatherer subagent)
**Duration**: ~3 minutes

**Subagent Prompt**:
```
Scan Signal Lab codebase and identify:

1. Existing modules (apps/core/src/*)
2. Current patterns (repository, service, controller)
3. Observability setup (metrics, logs, Sentry)
4. Frontend structure (components, pages)
5. Database schema (Prisma models)

Focus on:
- apps/core/src/
- apps/web/src/
- prisma/schema.prisma
- libs/

Output JSON with:
- modules: array of existing modules
- patterns: array of identified patterns
- observability: current setup
- frontend: component structure
- database: existing models
```

### Phase 3: Planning (default model)
**Goal**: Create high-level implementation plan

**Input**: Analysis + Codebase scan
**Output**: `phases/3-planning.json`
**Model**: default
**Duration**: ~5 minutes

**Subagent Prompt**:
```
Create implementation plan for Signal Lab PRD.

Requirements: {analysis.requirements}
Current Codebase: {codebase.modules}
Constraints: {analysis.constraints}

Create plan with:
1. Implementation phases (database → backend → frontend → observability)
2. Dependencies between phases
3. Risk assessment
4. Integration points with existing code

Output JSON with:
- phases: array of {name, tasks, dependencies}
- risks: array of potential issues
- integrationPoints: where new code connects to existing
```

### Phase 4: Decomposition (default model)
**Goal**: Break down into atomic tasks

**Input**: Planning + Requirements
**Output**: `phases/4-decomposition.json` + `tasks/*.json`
**Model**: default
**Duration**: ~5 minutes

**Subagent Prompt**:
```
Decompose requirements into atomic tasks for Signal Lab.

Requirements: {analysis.requirements}
Plan: {planning.phases}
Existing Patterns: {codebase.patterns}

For each requirement, create tasks that:
1. Take 5-10 minutes to complete
2. Have clear acceptance criteria
3. Use existing Signal Lab skills
4. Are marked as fast (80%) or default (20%) model

Task categories:
- database: Prisma schema changes
- backend: NestJS services/controllers
- frontend: React components
- observability: Metrics, logs, Sentry

Output JSON with:
- tasks: array of {
    id, title, type, complexity, model,
    skill, estimatedMinutes, dependencies,
    acceptanceCriteria, files
  }
```

**Model Selection Rules**:
- **fast model** (complexity: low):
  - Add field to Prisma schema
  - Create DTO with validation
  - Create simple endpoint
  - Add metric or log statement
  - Create UI component without complex logic
  - Add observability to existing code

- **default model** (complexity: medium/high):
  - Architecture planning
  - Complex business logic
  - Multi-system integration
  - Review with trade-off analysis

### Phase 5: Implementation (mixed models)
**Goal**: Execute tasks in dependency order

**Input**: Task list from decomposition
**Output**: `phases/5-implementation.json` + code changes
**Model**: 80% fast, 20% default
**Duration**: Variable (depends on task count)

**Execution Strategy**:
```typescript
// Group tasks by dependencies
const taskGroups = groupTasksByDependencies(tasks);

// Execute groups in order
for (const group of taskGroups) {
  // Execute independent tasks in parallel
  await Promise.all(group.map(task => executeTask(task)));
}

async function executeTask(task: Task) {
  // Select appropriate subagent
  const agentName = task.model === 'fast' ? 
    'general-task-execution' : 'context-gatherer';
  
  // Use existing skill if specified
  const prompt = task.skill ? 
    `Use @${task.skill} to: ${task.title}` :
    createTaskPrompt(task);
  
  // Execute with subagent
  const result = await invokeSubAgent({
    name: agentName,
    prompt,
    explanation: `Executing: ${task.title}`
  });
  
  // Validate completion
  await validateTask(task, result);
  
  // Update context
  await markTaskCompleted(task.id);
}
```

**Task Prompt Template**:
```
Task: {task.title}
Type: {task.type}
Complexity: {task.complexity}

Context:
- Existing code: {relevantFiles}
- Patterns to follow: {patterns}
- Acceptance criteria: {task.acceptanceCriteria}

Requirements:
{task.description}

Use Signal Lab conventions:
- Follow .cursor/rules/ for patterns
- Add observability (logs, metrics)
- Use existing skills where applicable

Files to modify: {task.files}
```

### Phase 6: Review (fast model, readonly)
**Goal**: Validate implementation quality

**Input**: Implementation results
**Output**: `phases/6-review.json`
**Model**: fast (readonly)
**Duration**: ~5 minutes

**Review Loop**:
```typescript
for (const domain of ['database', 'backend', 'frontend', 'observability']) {
  let attempts = 0;
  let passed = false;
  
  while (attempts < 3 && !passed) {
    // Run reviewer subagent
    const review = await reviewDomain(domain);
    
    if (review.passed) {
      passed = true;
    } else {
      // Re-implement with feedback
      await reimplementWithFeedback(domain, review.feedback);
      attempts++;
    }
  }
  
  if (!passed) {
    markDomainFailed(domain);
    // Continue with other domains
  }
}
```

**Reviewer Prompt**:
```
Review {domain} implementation for Signal Lab.

Files changed: {changedFiles}
Requirements: {requirements}

Check:
1. Follows Signal Lab conventions (.cursor/rules/)
2. Has proper observability (logs, metrics, Sentry)
3. Meets acceptance criteria
4. No regressions introduced
5. Code quality standards met

For each check, provide:
- status: pass/fail
- feedback: specific issues if failed

Output JSON with:
- passed: boolean
- checks: array of {name, status, feedback}
- overallFeedback: summary
```

### Phase 7: Report (fast model)
**Goal**: Generate completion report

**Input**: All phase results
**Output**: `phases/7-report.json` + console output
**Model**: fast
**Duration**: ~2 minutes

**Report Template**:
```
Signal Lab PRD Execution — {status}

Execution ID: {executionId}
Duration: {totalDuration} minutes
Started: {startedAt}
Completed: {completedAt}

Tasks: {completedTasks} completed, {failedTasks} failed, {retriedTasks} retried

Model Usage:
- Fast model: {fastModelCalls} calls
- Default model: {defaultModelCalls} calls
- Token usage: {tokenUsage.total} tokens

Completed:
{completedTasks.map(t => `✓ ${t.title}`).join('\n')}

Failed:
{failedTasks.map(t => `✗ ${t.title} (${t.failureReason})`).join('\n')}

Domains:
✓ Database: {databaseStatus}
✓ Backend: {backendStatus}
✓ Frontend: {frontendStatus}
✓ Observability: {observabilityStatus}

Next Steps:
{nextSteps.map(s => `- ${s}`).join('\n')}

Verification:
- Run: @health-check
- Check observability: @check-obs {feature}
- Review: @observability-review-skill
```

## Usage

### Start New Execution
```
@signal-lab-orchestrator docs/PRD-005-notifications.md
```

### Resume After Interruption
```
@signal-lab-orchestrator --resume .execution/2026-04-22-14-30
```

### Check Status
```
@signal-lab-orchestrator --status .execution/2026-04-22-14-30
```

## Implementation

### Main Orchestrator Function

```typescript
async function executeSignalLabPRD(prdPath: string, options: OrchestratorOptions = {}) {
  // Initialize or resume execution
  const context = options.resume ? 
    await loadContext(options.resume) :
    await initializeExecution(prdPath);
  
  try {
    // Phase 1: PRD Analysis (fast)
    if (shouldExecutePhase(context, 'analysis')) {
      await executePhase1Analysis(context);
    }
    
    // Phase 2: Codebase Scan (fast)
    if (shouldExecutePhase(context, 'codebase')) {
      await executePhase2CodebaseScan(context);
    }
    
    // Phase 3: Planning (default)
    if (shouldExecutePhase(context, 'planning')) {
      await executePhase3Planning(context);
    }
    
    // Phase 4: Decomposition (default)
    if (shouldExecutePhase(context, 'decomposition')) {
      await executePhase4Decomposition(context);
    }
    
    // Phase 5: Implementation (mixed)
    if (shouldExecutePhase(context, 'implementation')) {
      await executePhase5Implementation(context);
    }
    
    // Phase 6: Review (fast)
    if (shouldExecutePhase(context, 'review')) {
      await executePhase6Review(context);
    }
    
    // Phase 7: Report (fast)
    if (shouldExecutePhase(context, 'report')) {
      await executePhase7Report(context);
    }
    
    return context;
    
  } catch (error) {
    await handleExecutionError(context, error);
    throw error;
  }
}

function shouldExecutePhase(context: Context, phase: string): boolean {
  const phaseStatus = context.phases[phase]?.status;
  return phaseStatus !== 'completed';
}
```

### Context Management

```typescript
async function initializeExecution(prdPath: string): Promise<Context> {
  const executionId = generateExecutionId(); // 2026-04-22-14-30
  const executionDir = `.execution/${executionId}`;
  
  // Create directory structure
  await createDirectory(`${executionDir}/phases`);
  await createDirectory(`${executionDir}/tasks`);
  await createDirectory(`${executionDir}/logs`);
  
  // Copy PRD
  await copyFile(prdPath, `${executionDir}/prd.md`);
  
  // Initialize context
  const context: Context = {
    executionId,
    prdPath,
    status: 'in_progress',
    currentPhase: 'analysis',
    startedAt: new Date().toISOString(),
    phases: initializePhases(),
    signal: 42,
    tasks: [],
    metrics: initializeMetrics()
  };
  
  await saveContext(context);
  return context;
}

async function saveContext(context: Context) {
  const contextPath = `.execution/${context.executionId}/context.json`;
  await writeFile(contextPath, JSON.stringify(context, null, 2));
}

async function loadContext(executionDir: string): Promise<Context> {
  const contextPath = `${executionDir}/context.json`;
  const content = await readFile(contextPath);
  return JSON.parse(content);
}
```

### Task Execution with Retry

```typescript
async function executeTaskWithRetry(task: Task, context: Context): Promise<void> {
  let attempts = 0;
  const maxAttempts = 3;
  
  while (attempts < maxAttempts) {
    try {
      await executeTask(task, context);
      await markTaskCompleted(context, task.id);
      return;
    } catch (error) {
      attempts++;
      await logTaskAttempt(context, task.id, attempts, error);
      
      if (attempts >= maxAttempts) {
        await markTaskFailed(context, task.id, error.message);
        // Don't throw - continue with other tasks
        return;
      }
      
      // Wait before retry
      await sleep(1000 * attempts);
    }
  }
}
```

## Integration with Signal Lab Skills

### Using Existing Skills

```typescript
function createTaskPromptWithSkill(task: Task): string {
  if (task.skill) {
    return `
Use @${task.skill} to complete this task.

Task: ${task.title}
Type: ${task.type}
Acceptance Criteria:
${task.acceptanceCriteria.map(c => `- ${c}`).join('\n')}

Follow Signal Lab conventions from .cursor/rules/
`;
  }
  
  return createGenericTaskPrompt(task);
}
```

### Skill Mapping

```typescript
const SKILL_MAPPING = {
  'database': 'prisma-schema-skill',
  'backend-service': 'nestjs-module-skill',
  'backend-endpoint': 'add-endpoint',
  'frontend-component': 'react-component-skill',
  'observability': 'observability-skill',
  'review': 'observability-review-skill'
};

function selectSkillForTask(task: Task): string | null {
  return SKILL_MAPPING[task.type] || null;
}
```

## Monitoring & Logging

### Progress Tracking

```typescript
function logProgress(context: Context) {
  const progress = (context.completedTasks / context.totalTasks) * 100;
  
  console.log(`
Progress: ${progress.toFixed(1)}%
Phase: ${context.currentPhase}
Tasks: ${context.completedTasks}/${context.totalTasks}
Failed: ${context.failedTasks}
Model Usage: ${context.metrics.fastModelCalls} fast, ${context.metrics.defaultModelCalls} default
  `);
}
```

### Execution Log

```typescript
async function logToFile(context: Context, message: string) {
  const logPath = `.execution/${context.executionId}/logs/orchestrator.log`;
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] ${message}\n`;
  
  await appendFile(logPath, logEntry);
}
```

## Success Criteria

✅ **Context Economy**
- Main chat: <15k tokens
- Heavy work delegated to subagents
- State persisted in files

✅ **Atomic Decomposition**
- Tasks: 5-10 minutes each
- Clear acceptance criteria
- Explicit dependencies

✅ **Model Optimization**
- 80%+ tasks use fast model
- Complexity-based selection
- Explicit model marking

✅ **Resumability**
- Can resume from any phase
- Failed tasks don't block others
- State always consistent

✅ **Signal Lab Integration**
- Uses existing skills
- Follows project conventions
- Integrates with observability

## Related Files
- `.cursor/skills/signal-lab-orchestrator/COORDINATION.md` - Subagent prompts
- `.cursor/skills/signal-lab-orchestrator/EXAMPLE.md` - Usage examples
- `.cursor/commands/orchestrate-prd.md` - Command wrapper
- `.cursor/skills/` - All Signal Lab skills
- `.cursor/rules/` - Project conventions
