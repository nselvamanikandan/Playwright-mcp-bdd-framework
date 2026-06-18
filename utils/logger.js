/**
 * utils/logger.js
 * --------------------------------------------------------------------------
 * Winston-based logger shared across the framework.
 *
 * Levels used:
 *   - error : failures, exceptions
 *   - warn  : recoverable issues
 *   - info  : high-level test flow milestones
 *   - debug : granular step / locator detail
 *
 * Output goes to the console (colorised) and to rotating log files under
 * ./logs. Level is controlled by LOG_LEVEL in the active .env file.
 * --------------------------------------------------------------------------
 */
const fs = require('fs');
const path = require('path');
const winston = require('winston');

const logDir = path.resolve(process.cwd(), 'logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

const { combine, timestamp, printf, colorize, errors } = winston.format;

const lineFormat = printf(({ level, message, timestamp: ts, stack }) => {
  return `${ts} [${level}] ${stack || message}`;
});

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    errors({ stack: true }),
    lineFormat
  ),
  transports: [
    new winston.transports.Console({
      format: combine(
        colorize(),
        timestamp({ format: 'HH:mm:ss' }),
        lineFormat
      ),
    }),
    new winston.transports.File({
      filename: path.join(logDir, 'error.log'),
      level: 'error',
    }),
    new winston.transports.File({
      filename: path.join(logDir, 'combined.log'),
    }),
  ],
  exitOnError: false,
});

module.exports = logger;
