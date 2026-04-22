# Command: orchestrate-prd

## Purpose
Execute a Signal Lab PRD through the 7-phase orchestrator pipeline optimized for fast/default model usage with state persistence and resumability.

## Usage
```
@orchestrate-prd <prd-file-path> [options]
```

Examples:
```
@orchestrate-prd docs/PRD-005-notifications.md
@orchestrate-prd --resume .execution/2026-04-22-15-30
@orchestrate-prd --status .execution/2026-04-22-15-30
```

## What It Does
1. **Initializes Pipeline**: Creates state directory and metadata
2. **Executes Phases**: Runs 5-phase pipeline with appropriate models
3. **Manages Context**: Keeps main chat under 15k tokens
4. **Persists State**: Saves progress to files for resumability
5. **Optimizes Models**: Uses small models for 80%+ of tasks

## Pipeline Overview

```
PRD Document
     ↓
┌─────────────────────────────────────────────────────────┐
│                 ORCHESTRATOR PIPELINE                    │
├─────────────────────────────────────────────────────────┤
│ Phase 1: Analysis    │ Small Model  │ ~5k tokens        │
│ Phase 2: Planning    │ Medium Model │ ~8k tokens        │
│ Phase 3: Decompose   │ Small Model  │ ~3k per req       │
│ Phase 4: Implement   │ Mixed Models │ Variable          │
│ Phase 5: Review      │ Medium Model │ ~10k tokens       │
└─────────────────────────────────────────────────────────┘
     ↓
Implementation Complete
```

## Options

### Basic Options
- `--resume` - Resume from last checkpoint
- `--dry-run` - Analyze only, don't execute
- `--verbose` - Detailed logging
- `--force` - Overwrite existing state

### Performance Options
- `--parallel` - Enable parallel task execution
- `--max-tasks=N` - Maximum concurrent tasks (default: 3)
- `--small-model-threshold=N` - Complexity threshold for small model (default: 0.3)

### Model Selection
- `--prefer-small` - Use small models when possible
- `--prefer-quality` - Use larger models for better quality
- `--model-budget=N` - Token budget limit

## Step-by-Step Execution

### Step 1: Initialize State
```bash
# Create state directory
mkdir -p .prd-state/logs .prd-state/tasks .prd-state/checkpoints

# Initialize metadata
cat > .prd-state/meta.json << EOF
{
  "prdFile": "docs/PRD-005.md",
  "startedAt": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "currentPhase": "analysis",
  "phases": {
    "analysis": {"status": "pending"},
    "planning": {"status": "pending"},
    "decomposition": {"status": "pending"},
    "implementation": {"status": "pending"},
    "review": {"status": "pending"}
  }
}
EOF
```

### Step 2: Phase 1 - Analysis (Small Model)
```typescript
// Delegate to subagent with minimal context
const analysisPrompt = `
Parse PRD and extract:
1. Requirements list (R1, R2, etc.)
2. Acceptance criteria per requirement
3. Technical constraints
4. Success metrics

PRD: ${prdContent}
Output: Structured JSON
`;

const analysis = await invokeSubAgent({
  name: 'general-task-execution',
  prompt: analysisPrompt,
  explanation: 'Analyzing PRD structure with small model'
});
```

### Step 3: Phase 2 - Planning (Medium Model)
```typescript
// Create implementation plan
const planningPrompt = `
Create implementation plan:
1. Group requirements by domain
2. Identify dependencies
3. Create execution phases
4. Estimate complexity

Requirements: ${analysis.requirements}
Output: Implementation plan JSON
`;

const plan = await invokeSubAgent({
  name: 'general-task-execution',
  prompt: planningPrompt,
  explanation: 'Creating implementation plan'
});
```

### Step 4: Phase 3 - Decomposition (Small Model)
```typescript
// Break down each requirement independently
for (const requirement of analysis.requirements) {
  const decompositionPrompt = `
Break requirement into atomic tasks:
- Each task <30 minutes
- Clear acceptance criteria
- Specific file changes
- Independent execution

Requirement: ${requirement}
Output: Task list JSON
`;

  const tasks = await invokeSubAgent({
    name: 'general-task-execution',
    prompt: decompositionPrompt,
    explanation: `Decomposing ${requirement.id}`
  });
  
  // Save tasks for this requirement
  await saveTasksForRequirement(requirement.id, tasks);
}
```

### Step 5: Phase 4 - Implementation (Mixed Models)
```typescript
// Execute tasks with appropriate model size
const allTasks = await loadAllTasks();

for (const task of allTasks) {
  // Select model based on complexity
  const agentName = task.complexity < 0.3 ? 
    'general-task-execution' : 'context-gatherer';
  
  const result = await invokeSubAgent({
    name: agentName,
    prompt: createTaskPrompt(task),
    explanation: `Executing: ${task.title}`
  });
  
  // Validate and save result
  await validateAndSaveTask(task, result);
}
```

### Step 6: Phase 5 - Review (Medium Model)
```typescript
// Validate implementation completeness
const reviewPrompt = `
Review implementation:
1. All requirements implemented?
2. Acceptance criteria met?
3. Code quality standards?
4. Tests passing?

Requirements: ${analysis.requirements}
Implementation: ${executionSummary}
Output: Review report JSON
`;

const review = await invokeSubAgent({
  name: 'general-task-execution',
  prompt: reviewPrompt,
  explanation: 'Reviewing implementation completeness'
});
```

## State Management

### State Directory Structure
```
.prd-state/
├── meta.json              # Pipeline metadata
├── analysis.json          # Phase 1 output
├── plan.json             # Phase 2 output
├── execution-plan.json   # Merged task list
├── execution.json        # Phase 4 progress
├── review.json           # Phase 5 output
├── tasks/                # Individual requirement tasks
│   ├── R1-user-auth.json
│   ├── R2-api-endpoints.json
│   └── R3-database.json
├── checkpoints/          # Recovery points
│   ├── analysis-complete.json
│   ├── planning-complete.json
│   └── implementation-50pct.json
└── logs/                 # Execution logs
    ├── orchestrator.log
    ├── phase-1.log
    └── subagent-calls.log
```

### Checkpoint Creation
```bash
# Create checkpoint after each phase
create_checkpoint() {
  local phase=$1
  local timestamp=$(date +%s)
  
  cat > .prd-state/checkpoints/${phase}-${timestamp}.json << EOF
{
  "phase": "${phase}",
  "timestamp": "$(date -u +%Y-%m-%dT%H:%M:%SZ)",
  "progress": $(calculate_progress),
  "completedTasks": $(count_completed_tasks),
  "nextPhase": "$(get_next_phase ${phase})"
}
EOF
}
```

## Resume Functionality

### Resume from Checkpoint
```bash
# Find last successful checkpoint
LAST_CHECKPOINT=$(ls -t .prd-state/checkpoints/*.json | head -1)

if [ -f "$LAST_CHECKPOINT" ]; then
  RESUME_PHASE=$(jq -r '.nextPhase' "$LAST_CHECKPOINT")
  echo "Resuming from phase: $RESUME_PHASE"
  
  # Update meta.json
  jq ".currentPhase = \"$RESUME_PHASE\"" .prd-state/meta.json > tmp.json
  mv tmp.json .prd-state/meta.json
fi
```

### Recovery Validation
```bash
# Validate state consistency before resume
validate_state() {
  # Check required files exist
  [ -f .prd-state/meta.json ] || return 1
  [ -f .prd-state/analysis.json ] || return 1
  
  # Validate JSON structure
  jq empty .prd-state/meta.json || return 1
  jq empty .prd-state/analysis.json || return 1
  
  # Check phase consistency
  local current_phase=$(jq -r '.currentPhase' .prd-state/meta.json)
  case $current_phase in
    analysis|planning|decomposition|implementation|review) ;;
    *) return 1 ;;
  esac
  
  return 0
}
```

## Context Economy Implementation

### Token Tracking
```typescript
interface TokenUsage {
  mainChat: number;
  subAgents: {
    analysis: number;
    planning: number;
    decomposition: number;
    implementation: number;
    review: number;
  };
  total: number;
}

function trackTokenUsage(phase: string, tokens: number) {
  const usage = loadTokenUsage();
  usage.subAgents[phase] += tokens;
  usage.total += tokens;
  saveTokenUsage(usage);
  
  // Warn if approaching limits
  if (usage.mainChat > 12000) {
    console.warn('Main chat approaching 15k token limit');
  }
}
```

### Context Minimization
```typescript
// Keep main chat context minimal
function createMinimalContext(prdFile: string): string {
  return `
Executing PRD: ${prdFile}
Pipeline: Analysis → Planning → Decomposition → Implementation → Review
Current Phase: ${getCurrentPhase()}
Progress: ${getProgress()}%

State persisted in .prd-state/
Use subagents for heavy lifting.
`;
}
```

## Model Selection Strategy

### Complexity Assessment
```typescript
function assessTaskComplexity(task: Task): number {
  let complexity = 0;
  
  // File count factor
  complexity += task.files.length * 0.1;
  
  // Logic complexity
  if (task.type === 'algorithm') complexity += 0.4;
  if (task.type === 'architecture') complexity += 0.6;
  if (task.type === 'integration') complexity += 0.5;
  
  // Domain complexity
  if (task.domain === 'database') complexity += 0.3;
  if (task.domain === 'security') complexity += 0.4;
  
  return Math.min(complexity, 1.0);
}

function selectModelForTask(task: Task): string {
  const complexity = assessTaskComplexity(task);
  
  if (complexity < 0.3) return 'general-task-execution'; // Small model
  if (complexity < 0.7) return 'context-gatherer';      // Medium model
  return 'custom-agent-creator';                        // Large model
}
```

## Progress Monitoring

### Real-time Progress
```bash
# Monitor progress in real-time
monitor_progress() {
  while true; do
    local progress=$(jq -r '.completedTasks / .totalTasks * 100' .prd-state/meta.json)
    local phase=$(jq -r '.currentPhase' .prd-state/meta.json)
    
    echo "Phase: $phase | Progress: ${progress}%"
    
    # Check if completed
    if [ "$phase" = "completed" ]; then
      echo "PRD execution completed!"
      break
    fi
    
    sleep 10
  done
}
```

### Progress Visualization
```
PRD Orchestrator Progress
========================

Phase 1: Analysis      ✅ Completed (2 min)
Phase 2: Planning      ✅ Completed (3 min)
Phase 3: Decomposition ✅ Completed (5 min)
Phase 4: Implementation 🔄 In Progress (15/23 tasks)
  ├── Backend APIs     ✅ 8/8 tasks
  ├── Frontend UI      🔄 5/10 tasks
  └── Database Schema  ✅ 2/2 tasks
Phase 5: Review        ⏳ Pending

Overall Progress: 65% (15/23 tasks)
Estimated Completion: 12 minutes
Token Usage: 8.2k / 15k (main chat)
```

## Error Handling

### Task Failure Recovery
```typescript
async function handleTaskFailure(task: Task, error: Error) {
  // Log failure
  await logTaskFailure(task, error);
  
  // Attempt retry with different model
  if (task.retryCount < 3) {
    const alternativeAgent = selectAlternativeAgent(task);
    task.retryCount++;
    
    return await retryTaskWithAgent(task, alternativeAgent);
  }
  
  // Mark as failed and continue
  await markTaskFailed(task, error.message);
  
  // Check if failure is blocking
  if (task.isBlocking) {
    throw new Error(`Blocking task failed: ${task.id}`);
  }
}
```

### Graceful Degradation
```typescript
function handlePhaseFailure(phase: string, error: Error) {
  switch (phase) {
    case 'analysis':
      // Critical - cannot continue
      throw new Error(`Analysis failed: ${error.message}`);
    
    case 'planning':
      // Use default plan
      return createDefaultPlan();
    
    case 'decomposition':
      // Use coarse-grained tasks
      return createCoarseGrainedTasks();
    
    case 'implementation':
      // Continue with completed tasks
      return generatePartialReport();
    
    case 'review':
      // Generate basic review
      return createBasicReview();
  }
}
```

## Integration Examples

### With Existing Commands
```bash
# Use orchestrator with health checks
@orchestrate-prd docs/PRD-005.md
@health-check
@check-obs new-feature

# Resume after failure
@orchestrate-prd docs/PRD-005.md --resume
```

### With Skills
```typescript
// Orchestrator can invoke existing skills
const taskPrompt = `
Use @nestjs-module-skill to create user module.
Requirements: ${task.requirements}
Acceptance Criteria: ${task.acceptanceCriteria}
`;
```

## Success Metrics

### Context Economy ✅
- Main chat: <15k tokens
- Subagent delegation: 80%+ of work
- State persistence: File-based

### Atomic Decomposition ✅
- Task size: <30 minutes each
- Independence: Minimal dependencies
- Validation: Clear acceptance criteria

### Resumability ✅
- Checkpoint system: Every phase
- State recovery: Automatic
- Progress tracking: Real-time

### Model Optimization ✅
- Small model usage: 80%+ tasks
- Complexity-based selection: Automatic
- Token efficiency: Monitored

## Related Files
- `.cursor/skills/prd-orchestrator-skill.md` - Main orchestrator implementation
- `.cursor/commands/run-prd.md` - Simple PRD execution
- `.cursor/skills/observability-skill.md` - Observability integration
- `.cursor/rules/` - Project conventions and constraints