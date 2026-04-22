#!/usr/bin/env node

/**
 * Hook: Check Dangerous Shell Commands
 * 
 * Blocks or warns about dangerous commands before execution
 */

const fs = require('fs');

// Read stdin
let input = '';
process.stdin.on('data', (chunk) => {
  input += chunk;
});

process.stdin.on('end', () => {
  try {
    const data = JSON.parse(input);
    const command = data.command || '';
    
    // Dangerous patterns to block
    const dangerousPatterns = [
      { pattern: /rm\s+-rf\s+\//, message: 'Attempting to delete root directory!' },
      { pattern: /rm\s+-rf\s+\*/, message: 'Attempting to delete all files recursively!' },
      { pattern: /dd\s+if=.*of=\/dev\//, message: 'Attempting to write to disk device!' },
      { pattern: /mkfs/, message: 'Attempting to format filesystem!' },
      { pattern: /:\(\)\{.*:\|:.*\}/, message: 'Fork bomb detected!' },
    ];
    
    // Check for dangerous patterns
    for (const { pattern, message } of dangerousPatterns) {
      if (pattern.test(command)) {
        const response = {
          continue: false,
          permission: 'deny',
          userMessage: `🚨 BLOCKED: ${message}\n\nCommand: ${command}\n\nThis command is too dangerous to execute.`,
          agentMessage: 'This command was blocked by security policy. Please suggest a safer alternative.'
        };
        
        console.log(JSON.stringify(response));
        
        // Log to file
        const logPath = '.cursor/hooks.log';
        const timestamp = new Date().toISOString();
        fs.appendFileSync(logPath, `${timestamp} - BLOCKED dangerous command: ${command}\n`);
        
        return;
      }
    }
    
    // Warning patterns (allow but warn)
    const warningPatterns = [
      { pattern: /rm\s+-rf/, message: 'Recursive force delete' },
      { pattern: /docker\s+system\s+prune\s+-a/, message: 'Deleting all unused Docker resources' },
      { pattern: /npm\s+install\s+-g/, message: 'Global npm install' },
      { pattern: /chmod\s+777/, message: 'Setting overly permissive file permissions' },
      { pattern: /sudo/, message: 'Running with elevated privileges' },
    ];
    
    for (const { pattern, message } of warningPatterns) {
      if (pattern.test(command)) {
        const response = {
          continue: true,
          permission: 'ask',
          userMessage: `⚠️  Warning: ${message}\n\nCommand: ${command}\n\nAre you sure you want to proceed?`,
          agentMessage: 'User needs to confirm this potentially risky command.'
        };
        
        console.log(JSON.stringify(response));
        
        // Log to file
        const logPath = '.cursor/hooks.log';
        const timestamp = new Date().toISOString();
        fs.appendFileSync(logPath, `${timestamp} - WARNING command: ${command}\n`);
        
        return;
      }
    }
    
    // Command is safe, allow it
    const response = {
      continue: true,
      permission: 'allow'
    };
    
    console.log(JSON.stringify(response));
    
  } catch (error) {
    // On error, allow the command but log the error
    console.error('Hook error:', error.message);
    console.log(JSON.stringify({ continue: true, permission: 'allow' }));
  }
});
