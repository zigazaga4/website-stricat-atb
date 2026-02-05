import fs from 'fs';
import path from 'path';

const LOG_DIR = '/home/justhemis/justhemis_site/justhemis/logs';
const LOG_FILE = path.join(LOG_DIR, 'api-debug.log');

// Ensure log directory exists
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

function formatTimestamp(): string {
  return new Date().toISOString();
}

function writeLog(level: string, message: string, data?: unknown) {
  const timestamp = formatTimestamp();
  const logEntry = `[${timestamp}] [${level}] ${message}${data ? '\n' + JSON.stringify(data, null, 2) : ''}\n`;

  // Write to file
  fs.appendFileSync(LOG_FILE, logEntry);

  // Also log to console
  console.log(logEntry);
}

export const logger = {
  info: (message: string, data?: unknown) => writeLog('INFO', message, data),
  error: (message: string, data?: unknown) => writeLog('ERROR', message, data),
  debug: (message: string, data?: unknown) => writeLog('DEBUG', message, data),
  warn: (message: string, data?: unknown) => writeLog('WARN', message, data),
};

