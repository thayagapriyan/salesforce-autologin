/**
 * Scheduler Service
 * Handles cron-based scheduling of login tasks
 */

const cron = require('node-cron');
const logger = require('../utils/logger');
const { config } = require('../config/config');
const { loginToSalesforce } = require('./salesforceLogin');
const { sendSuccessEmail, sendFailureEmail } = require('./emailService');

/**
 * Execute the login and notification workflow
 */
async function executeLoginWorkflow() {
  logger.info('='.repeat(60));
  logger.info('Starting scheduled Salesforce login workflow');
  logger.info('='.repeat(60));

  try {
    // Attempt login
    const loginResult = await loginToSalesforce();

    // Send appropriate email notification
    if (loginResult.success) {
      await sendSuccessEmail(loginResult);
      logger.success('Login workflow completed successfully!');
    } else {
      await sendFailureEmail(loginResult);
      logger.warn('Login workflow completed with errors');
    }

    return loginResult;

  } catch (error) {
    logger.error(`Workflow error: ${error.message}`);
    
    // Try to send failure notification
    try {
      await sendFailureEmail({
        success: false,
        message: error.message,
        timestamp: new Date().toISOString()
      });
    } catch (emailError) {
      logger.error(`Failed to send error notification: ${emailError.message}`);
    }

    throw error;
  }
}

/**
 * Start the scheduler
 */
function startScheduler() {
  const schedule = config.scheduler.cronSchedule;

  // Validate cron expression
  if (!cron.validate(schedule)) {
    throw new Error(`Invalid cron expression: ${schedule}`);
  }

  logger.info(`Starting scheduler with cron expression: ${schedule}`);
  logger.info('Next login will occur on the 1st of each month at 9:00 AM (or as configured)');

  // Schedule the job
  const job = cron.schedule(schedule, async () => {
    logger.info('Scheduled job triggered');
    try {
      await executeLoginWorkflow();
    } catch (error) {
      logger.error(`Scheduled job failed: ${error.message}`);
    }
  }, {
    scheduled: true,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone // Use system timezone
  });

  logger.success('Scheduler started successfully');
  logger.info(`Timezone: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`);

  return job;
}

/**
 * Get next scheduled run time (approximate)
 */
function getNextRunInfo() {
  const now = new Date();
  const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1, 9, 0, 0);
  
  // If we're past the 1st of this month at 9 AM, next run is next month
  const thisMonth1st = new Date(now.getFullYear(), now.getMonth(), 1, 9, 0, 0);
  
  if (now < thisMonth1st) {
    return thisMonth1st;
  }
  return nextMonth;
}

module.exports = { startScheduler, executeLoginWorkflow, getNextRunInfo };
