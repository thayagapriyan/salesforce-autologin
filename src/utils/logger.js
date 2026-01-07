/**
 * Logger Utility
 * Provides console and file logging with timestamps
 */

const fs = require('fs');
const path = require('path');

const LOG_DIR = path.join(__dirname, '../../logs');

// Ensure logs directory exists
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true });
}

/**
 * Get formatted timestamp
 */
function getTimestamp() {
  return new Date().toISOString();
}

/**
 * Get log file path for current date
 */
function getLogFilePath() {
  const date = new Date().toISOString().split('T')[0];
  return path.join(LOG_DIR, `${date}.log`);
}

/**
 * Write to log file
 */
function writeToFile(level, message) {
  const logLine = `[${getTimestamp()}] [${level.toUpperCase()}] ${message}\n`;
  fs.appendFileSync(getLogFilePath(), logLine);
}

/**
 * Format message for console output with colors
 */
function formatConsole(level, message) {
  const colors = {
    info: '\x1b[36m',    // Cyan
    warn: '\x1b[33m',    // Yellow
    error: '\x1b[31m',   // Red
    success: '\x1b[32m', // Green
    reset: '\x1b[0m'
  };

  const color = colors[level] || colors.reset;
  return `${color}[${getTimestamp()}] [${level.toUpperCase()}]${colors.reset} ${message}`;
}

const logger = {
  info(message) {
    console.log(formatConsole('info', message));
    writeToFile('info', message);
  },

  warn(message) {
    console.warn(formatConsole('warn', message));
    writeToFile('warn', message);
  },

  error(message) {
    console.error(formatConsole('error', message));
    writeToFile('error', message);
  },

  success(message) {
    console.log(formatConsole('success', message));
    writeToFile('success', message);
  }
};

module.exports = logger;
