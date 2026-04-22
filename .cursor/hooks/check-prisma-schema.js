#!/usr/bin/env node

/**
 * Hook: After Prisma Schema Edit
 * 
 * Reminds developer to run migration and regenerate Prisma Client
 * after modifying prisma/schema.prisma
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
    
    // Check if the edited file is prisma/schema.prisma
    if (data.file_path && data.file_path.includes('prisma/schema.prisma')) {
      const message = `
⚠️  Prisma Schema Modified!

You've edited the Prisma schema. Don't forget to:

1. Create a migration:
   npx prisma migrate dev --name <descriptive_name>

2. Regenerate Prisma Client:
   npx prisma generate

3. Restart the backend:
   docker compose restart backend

4. Verify changes:
   - Check migration SQL in prisma/migrations/
   - Test CRUD operations
   - Run: npm run typecheck

Need help? Use @prisma-schema-skill for guidance.
`;

      // Log to hooks output
      console.error(message);
      
      // Write to log file for persistence
      const logPath = '.cursor/hooks.log';
      const timestamp = new Date().toISOString();
      fs.appendFileSync(logPath, `${timestamp} - Prisma schema edited\n`);
    }
  } catch (error) {
    console.error('Hook error:', error.message);
  }
});
