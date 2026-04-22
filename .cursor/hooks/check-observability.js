#!/usr/bin/env node

/**
 * Hook: Check Observability After File Edit
 * 
 * Checks if new service/controller files have proper observability
 * (logging, metrics, error tracking)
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
    
    // Check if edited file is a service or controller
    const filePath = data.file_path || '';
    const isService = filePath.includes('/services/') && filePath.endsWith('.service.ts');
    const isController = filePath.includes('/controllers/') && filePath.endsWith('.controller.ts');
    
    if (!isService && !isController) {
      return; // Not a file we care about
    }
    
    // Read the file content
    const fullPath = path.join(process.cwd(), filePath);
    if (!fs.existsSync(fullPath)) {
      return;
    }
    
    const content = fs.readFileSync(fullPath, 'utf8');
    
    // Check for observability patterns
    const hasLogger = content.includes('LoggerService') || content.includes('this.logger');
    const hasMetrics = content.includes('MetricsService') || content.includes('this.metrics');
    const hasSentry = content.includes('Sentry.captureException');
    const hasLogging = content.includes('this.logger.info') || content.includes('this.logger.error');
    
    const issues = [];
    
    if (!hasLogger) {
      issues.push('❌ LoggerService not injected');
    }
    if (!hasLogging) {
      issues.push('❌ No logging statements found');
    }
    if (!hasMetrics && isService) {
      issues.push('⚠️  MetricsService not injected (recommended for services)');
    }
    if (!hasSentry && isService) {
      issues.push('⚠️  No Sentry error tracking (recommended for error handling)');
    }
    
    if (issues.length > 0) {
      const message = `
⚠️  Observability Check: ${path.basename(filePath)}

${issues.join('\n')}

Recommendations:
- Add LoggerService injection
- Add logging at entry/exit/error points
- Add MetricsService for counters and histograms
- Add Sentry.captureException in catch blocks

Use @observability-skill or @check-obs for guidance.
`;
      
      console.error(message);
      
      // Log to file
      const logPath = '.cursor/hooks.log';
      const timestamp = new Date().toISOString();
      fs.appendFileSync(logPath, `${timestamp} - Observability check: ${filePath} - ${issues.length} issues\n`);
    } else {
      // All good!
      const message = `✅ Observability check passed: ${path.basename(filePath)}`;
      console.error(message);
    }
  } catch (error) {
    console.error('Hook error:', error.message);
  }
});
