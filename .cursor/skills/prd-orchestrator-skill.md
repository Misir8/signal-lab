---
name: PRD Orchestrator
description: Execute PRD through pipeline with small-model optimization and state persistence
---

# PRD Orchestrator Skill

## Purpose
Execute a PRD through a structured pipeline: analysis → plan → decomposition → implementation → review, optimized for small models with minimal context usage.

## When to Use
- Implementing a complete PRD document
- Need to minimize context in main chat (~15k tokens)
- Want to leverage small/fast models for 80%+ of tasks
- Require resumability after failures
- Need atomic task decomposition

## What This Skill Does
1. **Context Economy**: Main chat uses minimal tokens, heavy work in subagents
2. **Atomic Decomposition**: Tasks broken down for small model execution
3. **State Persistence**: State lives in files, not chat history
4. **Resumability**: Continue from any phase after failure
5. **Pipeline Orchestration**: Structured workflow with checkpoints

## Prerequisites
- PRD document exists and is accessible
- Subagent system available (invokeSubAgent tool)
- File system access for state persistence

## Pipeline Phases

### Phase 1: Analysis (Small Model)
**Goal**: Parse PRD and extract structured requirements
**Context**: ~5k tokens
**Model**: Fast/Small

**Tasks**:
1. Parse PRD document structure
2. Extract requirements list
3. Identify acceptance criteria
4. Extract technical constraints
5. Create structured analysis file

**Output**: `.prd-state/analysis.json`

### Phase 2: Planning (Medium Model)
**Goal**: Create high-level implementation plan
**Context**: ~8k tokens
**Model**: Medium

**Tasks**:
1. Group requirements by domain
2. Identify dependencies
3. Create phase breakdown
4. Estimate complexity
5. Generate implementation order

**Output**: `.prd-state/plan.json`

### Phase 3: Decomposition (Small Model)
**Goal**: Break down each requirement into atomic tasks
**Context**: ~3k tokens per requirement
**Model**: Fast/Small

**Tasks**:
1. Create task breakdown per requirement
2. Define acceptance criteria per task
3. Identify file changes needed
4. Create task dependency graph
5. Generate execution scripts

**Output**: `.prd-state/tasks/*.json`

### Phase 4: Implementation (Mixed Models)
**Goal**: Execute tasks with appropriate model size
**Context**: Variable per task
**Model**: Task-dependent

**Tasks**:
1. Execute simple tasks with small models
2. Use medium models for complex logic
3. Use large models for architecture decisions
4. Validate each task completion
5. Update state after each task

**Output**: Code changes + `.prd-state/execution.json`

### Phase 5: Review (Medium Model)
**Goal**: Validate implementation against requirements
**Context**: ~10k tokens
**Model**: Medium

**Tasks**:
1. Check all requirements implemented
2. Validate acceptance criteria
3. Run automated tests
4. Generate completion report
5. Identify remaining issues

**Output**: `.prd-state/review.json`

## State Management

### State Directory Structure
```
.prd-state/
├── meta.json           # Pipeline metadata
├── analysis.json       # Phase 1 output
├── plan.json          # Phase 2 output
├── tasks/             # Phase 3 outputs
│   ├── req-1.json
│   ├── req-2.json
│   └── ...
├── execution.json     # Phase 4 progress
├── review.json        # Phase 5 output
└── logs/              # Execution logs
    ├── phase-1.log
    ├── phase-2.log
    └── ...
```

### Meta State Schema
```json
{
  "prdFile": "docs/PRD-004.md",
  "startedAt": "2026-04-22T10:00:00Z",
  "currentPhase": "implementation",
  "phases": {
    "analysis": { "status": "completed", "completedAt": "..." },
    "planning": { "status": "completed", "completedAt": "..." },
    "decomposition": { "status": "completed", "completedAt": "..." },
    "implementation": { "status": "in_progress", "progress": 0.6 },
    "review": { "status": "pending" }
  },
  "totalTasks": 15,
  "completedTasks": 9,
  "failedTasks": 0
}
```

## Implementation

### Main Orchestrator Function

```typescript
async function executePRD(prdFile: string, options: OrchestratorOptions = {}) {
  // Initialize state
  const state = await initializeState(prdFile);
  
  try {
    // Phase 1: Analysis (Small Model)
    if (state.currentPhase === 'analysis') {
      await executePhase1Analysis(state);
      await updatePhaseStatus(state, 'analysis', 'completed');
      state.currentPhase = 'planning';
    }
    
    // Phase 2: Planning (Medium Model)
    if (state.currentPhase === 'planning') {
      await executePhase2Planning(state);
      await updatePhaseStatus(state, 'planning', 'completed');
      state.currentPhase = 'decomposition';
    }
    
    // Phase 3: Decomposition (Small Model)
    if (state.currentPhase === 'decomposition') {
      await executePhase3Decomposition(state);
      await updatePhaseStatus(state, 'decomposition', 'completed');
      state.currentPhase = 'implementation';
    }
    
    // Phase 4: Implementation (Mixed Models)
    if (state.currentPhase === 'implementation') {
      await executePhase4Implementation(state);
      await updatePhaseStatus(state, 'implementation', 'completed');
      state.currentPhase = 'review';
    }
    
    // Phase 5: Review (Medium Model)
    if (state.currentPhase === 'review') {
      await executePhase5Review(state);
      await updatePhaseStatus(state, 'review', 'completed');
      state.currentPhase = 'completed';
    }
    
    return await generateCompletionReport(state);
    
  } catch (error) {
    await logError(state, error);
    throw new Error(`PRD execution failed at phase ${state.currentPhase}: ${error.message}`);
  }
}
```

### Phase 1: Analysis Implementation

```typescript
async function executePhase1Analysis(state: PRDState) {
  const prompt = `
Analyze this PRD document and extract structured requirements.

PRD File: ${state.prdFile}

Extract:
1. Goal and purpose
2. List of requirements (R1, R2, etc.)
3. Acceptance criteria for each requirement
4. Technical constraints
5. Success metrics

Output as structured JSON.
Keep analysis concise and focused.
`;

  const result = await invokeSubAgent({
    name: 'general-task-execution',
    prompt,
    explanation: 'Analyzing PRD structure and requirements with small model'
  });
  
  const analysis = parseAnalysisResult(result);
  await saveState(state, 'analysis.json', analysis);
  
  logPhaseCompletion(state, 'analysis', `Extracted ${analysis.requirements.length} requirements`);
}
```

### Phase 2: Planning Implementation

```typescript
async function executePhase2Planning(state: PRDState) {
  const analysis = await loadState(state, 'analysis.json');
  
  const prompt = `
Create implementation plan for PRD requirements.

Requirements: ${JSON.stringify(analysis.requirements, null, 2)}
Constraints: ${JSON.stringify(analysis.constraints, null, 2)}

Create:
1. Requirement grouping by domain (backend, frontend, database, etc.)
2. Dependency analysis
3. Implementation phases
4. Risk assessment
5. Execution order

Optimize for:
- Minimal dependencies between tasks
- Parallel execution where possible
- Early validation opportunities

Output as structured JSON plan.
`;

  const result = await invokeSubAgent({
    name: 'general-task-execution',
    prompt,
    explanation: 'Creating implementation plan with medium model'
  });
  
  const plan = parsePlanningResult(result);
  await saveState(state, 'plan.json', plan);
  
  logPhaseCompletion(state, 'planning', `Created ${plan.phases.length} phases`);
}
```

### Phase 3: Decomposition Implementation

```typescript
async function executePhase3Decomposition(state: PRDState) {
  const analysis = await loadState(state, 'analysis.json');
  const plan = await loadState(state, 'plan.json');
  
  // Process each requirement independently with small model
  for (const requirement of analysis.requirements) {
    const prompt = `
Break down requirement into atomic tasks.

Requirement: ${JSON.stringify(requirement, null, 2)}
Context: ${JSON.stringify(plan.context, null, 2)}

Create atomic tasks that:
1. Can be completed in <30 minutes
2. Have clear acceptance criteria
3. Specify exact files to modify
4. Include validation steps
5. Are independent where possible

Output as task list JSON.
`;

    const result = await invokeSubAgent({
      name: 'general-task-execution',
      prompt,
      explanation: `Decomposing requirement ${requirement.id} into atomic tasks`
    });
    
    const tasks = parseDecompositionResult(result);
    await saveState(state, `tasks/${requirement.id}.json`, tasks);
  }
  
  // Merge all tasks and create execution order
  const allTasks = await mergeAllTasks(state);
  await saveState(state, 'execution-plan.json', allTasks);
  
  logPhaseCompletion(state, 'decomposition', `Created ${allTasks.length} atomic tasks`);
}
```

### Phase 4: Implementation Implementation

```typescript
async function executePhase4Implementation(state: PRDState) {
  const executionPlan = await loadState(state, 'execution-plan.json');
  
  for (const task of executionPlan.tasks) {
    try {
      // Choose model based on task complexity
      const agentName = selectAgentForTask(task);
      
      const prompt = createTaskPrompt(task);
      
      const result = await invokeSubAgent({
        name: agentName,
        prompt,
        explanation: `Executing task: ${task.title}`
      });
      
      // Validate task completion
      const validation = await validateTaskCompletion(task, result);
      
      if (validation.success) {
        await markTaskCompleted(state, task.id);
        logTaskCompletion(state, task);
      } else {
        await markTaskFailed(state, task.id, validation.errors);
        logTaskFailure(state, task, validation.errors);
      }
      
      // Update progress
      await updateImplementationProgress(state);
      
    } catch (error) {
      await markTaskFailed(state, task.id, [error.message]);
      logTaskFailure(state, task, [error.message]);
    }
  }
  
  logPhaseCompletion(state, 'implementation', `Completed ${state.completedTasks}/${state.totalTasks} tasks`);
}

function selectAgentForTask(task: Task): string {
  // Simple tasks → general-task-execution (small model)
  if (task.complexity === 'simple' || task.type === 'file-edit') {
    return 'general-task-execution';
  }
  
  // Context gathering → context-gatherer
  if (task.type === 'analysis' || task.type === 'investigation') {
    return 'context-gatherer';
  }
  
  // Default to general execution
  return 'general-task-execution';
}
```

### Phase 5: Review Implementation

```typescript
async function executePhase5Review(state: PRDState) {
  const analysis = await loadState(state, 'analysis.json');
  const executionResults = await loadState(state, 'execution.json');
  
  const prompt = `
Review PRD implementation completeness.

Original Requirements: ${JSON.stringify(analysis.requirements, null, 2)}
Execution Results: ${JSON.stringify(executionResults.summary, null, 2)}

Validate:
1. All requirements implemented
2. Acceptance criteria met
3. No regressions introduced
4. Code quality standards met
5. Tests passing

Generate:
1. Completion status per requirement
2. Issues found
3. Recommendations
4. Next steps

Output as structured review JSON.
`;

  const result = await invokeSubAgent({
    name: 'general-task-execution',
    prompt,
    explanation: 'Reviewing implementation completeness'
  });
  
  const review = parseReviewResult(result);
  await saveState(state, 'review.json', review);
  
  logPhaseCompletion(state, 'review', `Review completed: ${review.overallStatus}`);
}
```

## Usage Examples

### Basic Usage
```typescript
// Execute complete PRD
await executePRD('docs/PRD-004-orchestrator.md');
```

### Resume from Failure
```typescript
// Resume from last checkpoint
const state = await loadExistingState('.prd-state');
await executePRD(state.prdFile, { resumeFrom: state.currentPhase });
```

### Custom Configuration
```typescript
await executePRD('docs/PRD-005.md', {
  maxConcurrentTasks: 3,
  smallModelThreshold: 0.3,
  enableParallelExecution: true,
  logLevel: 'verbose'
});
```

## Context Economy Metrics

### Target Token Usage
- **Main Chat**: ~15k tokens total
- **Phase 1 (Analysis)**: ~5k tokens
- **Phase 2 (Planning)**: ~8k tokens  
- **Phase 3 (Decomposition)**: ~3k tokens per requirement
- **Phase 4 (Implementation)**: Variable per task (1k-10k)
- **Phase 5 (Review)**: ~10k tokens

### Model Selection Strategy
- **Small Model (80%+ tasks)**: File edits, simple logic, data transformation
- **Medium Model (15% tasks)**: Planning, complex logic, integration
- **Large Model (5% tasks)**: Architecture decisions, complex problem solving

## Error Handling & Resumability

### Checkpoint System
```typescript
async function createCheckpoint(state: PRDState, phase: string) {
  const checkpoint = {
    timestamp: new Date().toISOString(),
    phase,
    progress: calculateProgress(state),
    completedTasks: state.completedTasks,
    failedTasks: state.failedTasks
  };
  
  await saveState(state, `checkpoints/${phase}-${Date.now()}.json`, checkpoint);
}
```

### Recovery Mechanism
```typescript
async function recoverFromFailure(stateDir: string): Promise<PRDState> {
  const meta = await loadState({ stateDir }, 'meta.json');
  
  // Find last successful checkpoint
  const lastCheckpoint = await findLastCheckpoint(stateDir);
  
  if (lastCheckpoint) {
    console.log(`Resuming from ${lastCheckpoint.phase} at ${lastCheckpoint.progress}% progress`);
    return await restoreFromCheckpoint(lastCheckpoint);
  }
  
  throw new Error('No valid checkpoint found for recovery');
}
```

## Monitoring & Observability

### Progress Tracking
```typescript
interface ProgressMetrics {
  totalRequirements: number;
  completedRequirements: number;
  totalTasks: number;
  completedTasks: number;
  failedTasks: number;
  currentPhase: string;
  estimatedCompletion: string;
  tokenUsage: {
    mainChat: number;
    subAgents: number;
    total: number;
  };
}
```

### Logging Strategy
```typescript
function logPhaseCompletion(state: PRDState, phase: string, summary: string) {
  const log = {
    timestamp: new Date().toISOString(),
    phase,
    summary,
    duration: calculatePhaseDuration(state, phase),
    tokenUsage: getPhaseTokenUsage(state, phase)
  };
  
  appendLog(state, `phase-${phase}.log`, log);
  updateProgressMetrics(state);
}
```

## Validation & Testing

### Task Validation
```typescript
async function validateTaskCompletion(task: Task, result: any): Promise<ValidationResult> {
  const checks = [];
  
  // File existence checks
  for (const file of task.expectedFiles) {
    checks.push(await fileExists(file));
  }
  
  // Acceptance criteria checks
  for (const criteria of task.acceptanceCriteria) {
    checks.push(await validateCriteria(criteria, result));
  }
  
  // Code quality checks
  if (task.type === 'code') {
    checks.push(await runLinting(task.files));
    checks.push(await runTypeCheck(task.files));
  }
  
  return {
    success: checks.every(c => c.passed),
    errors: checks.filter(c => !c.passed).map(c => c.error)
  };
}
```

## Integration with Existing Skills

### Skill Composition
```typescript
// Use existing skills within tasks
async function executeTaskWithSkill(task: Task): Promise<any> {
  switch (task.skillType) {
    case 'observability':
      return await invokeSkill('observability-skill', task.context);
    
    case 'nestjs-module':
      return await invokeSkill('nestjs-module-skill', task.context);
    
    case 'react-component':
      return await invokeSkill('react-component-skill', task.context);
    
    default:
      return await executeGenericTask(task);
  }
}
```

## Success Metrics

### Context Economy
- ✅ Main chat uses <15k tokens
- ✅ 80%+ tasks use small/fast models
- ✅ State persisted in files, not chat history

### Atomic Decomposition
- ✅ Tasks are <30 minutes each
- ✅ Clear acceptance criteria per task
- ✅ Minimal inter-task dependencies

### Resumability
- ✅ Can resume from any phase
- ✅ Checkpoint system prevents data loss
- ✅ Progress tracking and reporting

### Quality
- ✅ All requirements validated
- ✅ Automated testing integration
- ✅ Code quality checks

## Related Files
- `.cursor/commands/run-prd.md` - Simple PRD execution
- `.cursor/skills/observability-skill.md` - Observability patterns
- `.cursor/skills/nestjs-module-skill.md` - NestJS patterns
- `.cursor/rules/` - All project conventions