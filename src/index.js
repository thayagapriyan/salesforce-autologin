/**
 * Salesforce Auto-Login Application
 * Main Entry Point
 * 
 * This application automatically logs into Salesforce Developer Edition
 * organizations monthly to prevent them from becoming inactive.
 */

const logger = require('./utils/logger');
const { config, validateConfig } = require('./config/config');
const { startScheduler, executeLoginWorkflow, getNextRunInfo } = require('./services/scheduler');

/**
 * Display application banner
 */
function displayBanner() {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   ☁️  Salesforce Auto-Login Service                           ║
║                                                               ║
║   Keeps your Developer Edition orgs active by logging in     ║
║   monthly and sending email notifications.                   ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
  `);
}

/**
 * Main application entry point
 */
async function main() {
  displayBanner();

  try {
    // Validate configuration
    logger.info('Validating configuration...');
    validateConfig();
    logger.success('Configuration validated successfully');

    // Check for --run-now flag
    const runNow = process.argv.includes('--run-now');

    if (runNow) {
      logger.info('Running immediate login (--run-now flag detected)');
      await executeLoginWorkflow();
      logger.info('Immediate login completed. Exiting...');
      process.exit(0);
    }

    // Start the scheduler
    logger.info('Starting scheduled service...');
    startScheduler();

    // Display next run information
    const nextRun = getNextRunInfo();
    logger.info(`Next scheduled login: ${nextRun.toLocaleString()}`);

    // Keep the process running
    logger.info('Service is running. Press Ctrl+C to stop.');

    // Handle graceful shutdown
    process.on('SIGINT', () => {
      logger.info('Received SIGINT. Shutting down gracefully...');
      process.exit(0);
    });

    process.on('SIGTERM', () => {
      logger.info('Received SIGTERM. Shutting down gracefully...');
      process.exit(0);
    });

  } catch (error) {
    logger.error(`Application error: ${error.message}`);
    console.error(error);
    process.exit(1);
  }
}

// Run the application
main();
