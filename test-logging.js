import { logger } from './src/logger.js';
import dotenv from 'dotenv';

dotenv.config();

// Demonstrate all log levels
console.log('\n=== Testing Logging System ===\n');

logger.info('This is an INFO message - standard operational information');
logger.warn('This is a WARN message - something needs attention');
logger.error('This is an ERROR message - something went wrong');
logger.debug('This is a DEBUG message - detailed debugging information');

// Demonstrate logging with metadata
logger.info('Message with metadata', { userId: 123, action: 'login' });

// Demonstrate error logging with stack trace
try {
  throw new Error('Example error for demonstration');
} catch (error) {
  logger.error('Caught an error:', error.message, { stack: error.stack });
}

console.log('\n=== Check the following locations for logs ===');
console.log('1. Console output (above)');
console.log('2. ./logs/api-permissions-sync-YYYY-MM-DD.log (all logs)');
console.log('3. ./logs/api-permissions-sync-error-YYYY-MM-DD.log (errors only)');

if (process.env.SYSLOG_ENABLED === 'true') {
  console.log(`4. Syslog server at ${process.env.SYSLOG_HOST}:${process.env.SYSLOG_PORT}`);
}

console.log('\n=== Log rotation configured ===');
console.log(`- Max file size: ${process.env.FILE_LOG_MAX_SIZE || '20m'}`);
console.log(`- Max files: ${process.env.FILE_LOG_MAX_FILES || '14d'}`);
console.log(`- Log directory: ${process.env.FILE_LOG_DIR || './logs'}`);
