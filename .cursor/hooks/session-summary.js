#!/usr/bin/env node

/**
 * Hook: Session Summary
 * 
 * Provides a summary when an agent session completes
 */

const fs = require('fs');
const path = require('path');

// Read stdin
let input = '';
process.stdin.on('data', (chunk) => {
  input += chunk;
});

process.stdin.on('end', () => {
  try {
    const data = JSON.parse(input);
    const status = data.status || 'unknown';
    
    // Read the hooks log to see what happened during this session
    const logPath = '.cursor/hooks.log';
    let sessionEvents = [];
    
    if (fs.existsSync(logPath)) {
      const logs = fs.readFileSync(logPath, 'utf8');
      const lines = logs.split('\n').filter(line => line.trim());
      
      // Get last 10 events
      sessionEvents = lines.slice(-10);
    }
    
    const statusEmoji = {
      completed: '✅',
      aborted: '⚠️',
      error: '❌'
    };
    
    const emoji = statusEmoji[status] || '📝';
    
    let message = `
${emoji} Agent Session ${status.toUpperCase()}

Conversation ID: ${data.conversation_id}
Generation ID: ${data.generation_id}
`;
    
    if (sessionEvents.length > 0) {
      message += `\nRecent Events:\n${sessionEvents.slice(-5).join('\n')}`;
    }
    
    message += `

Next Steps:
- Run tests: npm test
- Check observability: @check-obs
- Verify changes: @health-check
- Commit changes: git add -A && git commit -m "..."
`;
    
    console.error(message);
    
    // Log session completion
    const timestamp = new Date().toISOString();
    fs.appendFileSync(logPath, `${timestamp} - Session ${status}: ${data.conversation_id}\n`);
    
    // Optional: Create a session summary file
    const summaryDir = '.cursor/sessions';
    if (!fs.existsSync(summaryDir)) {
      fs.mkdirSync(summaryDir, { recursive: true });
    }
    
    const summaryFile = path.join(summaryDir, `${data.conversation_id}.txt`);
    fs.writeFileSync(summaryFile, `Session Summary
Status: ${status}
Conversation ID: ${data.conversation_id}
Generation ID: ${data.generation_id}
Timestamp: ${timestamp}

Recent Events:
${sessionEvents.join('\n')}
`);
    
  } catch (error) {
    console.error('Hook error:', error.message);
  }
});
