import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';
import 'winston-syslog';

const { combine, timestamp, printf, colorize, errors } = winston.format;

/**
 * Custom log format
 */
const customFormat = printf(({ level, message, timestamp, stack, ...metadata }) => {
  let msg = `${timestamp} [${level}]: ${message}`;
  
  // Add metadata if present
  if (Object.keys(metadata).length > 0) {
    msg += ` ${JSON.stringify(metadata)}`;
  }
  
  // Add stack trace for errors
  if (stack) {
    msg += `\n${stack}`;
  }
  
  return msg;
});

/**
 * Create logger instance with multiple transports
 */
function createLogger() {
  const transports = [];

  // Console transport (always enabled)
  const consoleLogLevel = process.env.CONSOLE_LOG_LEVEL || 'info';
  transports.push(
    new winston.transports.Console({
      level: consoleLogLevel,
      format: combine(
        colorize(),
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        errors({ stack: true }),
        customFormat
      )
    })
  );

  // File transport with rotation (if enabled)
  const fileLogEnabled = process.env.FILE_LOG_ENABLED !== 'false'; // default: true
  if (fileLogEnabled) {
    const fileLogLevel = process.env.FILE_LOG_LEVEL || 'info';
    const fileLogDir = process.env.FILE_LOG_DIR || './logs';
    const fileLogMaxSize = process.env.FILE_LOG_MAX_SIZE || '20m';
    const fileLogMaxFiles = process.env.FILE_LOG_MAX_FILES || '14d';

    transports.push(
      new DailyRotateFile({
        level: fileLogLevel,
        dirname: fileLogDir,
        filename: 'api-permissions-sync-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        maxSize: fileLogMaxSize,
        maxFiles: fileLogMaxFiles,
        format: combine(
          timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
          errors({ stack: true }),
          customFormat
        ),
        auditFile: `${fileLogDir}/.audit.json`
      })
    );

    // Separate file for errors only
    transports.push(
      new DailyRotateFile({
        level: 'error',
        dirname: fileLogDir,
        filename: 'api-permissions-sync-error-%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        maxSize: fileLogMaxSize,
        maxFiles: fileLogMaxFiles,
        format: combine(
          timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
          errors({ stack: true }),
          customFormat
        ),
        auditFile: `${fileLogDir}/.audit-error.json`
      })
    );
  }

  // Syslog transport (if enabled)
  const syslogEnabled = process.env.SYSLOG_ENABLED === 'true';
  if (syslogEnabled) {
    const syslogHost = process.env.SYSLOG_HOST || 'localhost';
    const syslogPort = parseInt(process.env.SYSLOG_PORT || '514', 10);
    const syslogProtocol = process.env.SYSLOG_PROTOCOL || 'udp4'; // udp4, tcp4, unix
    const syslogLevel = process.env.SYSLOG_LEVEL || 'info';
    const syslogAppName = process.env.SYSLOG_APP_NAME || 'api-permissions-sync';

    transports.push(
      new winston.transports.Syslog({
        level: syslogLevel,
        host: syslogHost,
        port: syslogPort,
        protocol: syslogProtocol,
        app_name: syslogAppName,
        format: combine(
          timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
          customFormat
        )
      })
    );
  }

  // Create logger
  const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    transports: transports,
    exitOnError: false
  });

  return logger;
}

// Export singleton logger instance
export const logger = createLogger();

/**
 * Log startup configuration
 */
export function logStartupConfig() {
  logger.info('Logger initialized with the following configuration:');
  logger.info(`  Console logging: enabled (level: ${process.env.CONSOLE_LOG_LEVEL || 'info'})`);
  
  const fileLogEnabled = process.env.FILE_LOG_ENABLED !== 'false';
  if (fileLogEnabled) {
    logger.info(`  File logging: enabled (level: ${process.env.FILE_LOG_LEVEL || 'info'})`);
    logger.info(`    Directory: ${process.env.FILE_LOG_DIR || './logs'}`);
    logger.info(`    Max size: ${process.env.FILE_LOG_MAX_SIZE || '20m'}`);
    logger.info(`    Max files: ${process.env.FILE_LOG_MAX_FILES || '14d'}`);
  } else {
    logger.info('  File logging: disabled');
  }

  const syslogEnabled = process.env.SYSLOG_ENABLED === 'true';
  if (syslogEnabled) {
    logger.info(`  Syslog: enabled (level: ${process.env.SYSLOG_LEVEL || 'info'})`);
    logger.info(`    Host: ${process.env.SYSLOG_HOST || 'localhost'}:${process.env.SYSLOG_PORT || '514'}`);
    logger.info(`    Protocol: ${process.env.SYSLOG_PROTOCOL || 'udp4'}`);
  } else {
    logger.info('  Syslog: disabled');
  }
}
