/**
 * Configuration Module
 * Loads and validates environment variables
 */

require("dotenv").config();

const config = {
  // Salesforce Configuration
  salesforce: {
    username: process.env.SF_USERNAME,
    password: process.env.SF_PASSWORD,
    loginUrl: process.env.SF_LOGIN_URL || "https://login.salesforce.com",
  },

  // Email SMTP Configuration
  email: {
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    secure: process.env.SMTP_SECURE === "true",
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    notifyEmail: process.env.NOTIFY_EMAIL,
  },

  // Scheduler Configuration
  scheduler: {
    cronSchedule: process.env.CRON_SCHEDULE || "0 9 1 * *", // Default: 1st of month at 9 AM
  },

  // Application Settings
  app: {
    headless: process.env.HEADLESS !== "false",
    screenshotOnSuccess: process.env.SCREENSHOT_ON_SUCCESS !== "false",
    logLevel: process.env.LOG_LEVEL || "info",
  },
};

/**
 * Validate required configuration
 */
function validateConfig() {
  const errors = [];

  if (!config.salesforce.username) {
    errors.push("SF_USERNAME is required");
  }
  if (!config.salesforce.password) {
    errors.push("SF_PASSWORD is required");
  }
  if (!config.email.user) {
    errors.push("SMTP_USER is required for email notifications");
  }
  if (!config.email.pass) {
    errors.push("SMTP_PASS is required for email notifications");
  }
  if (!config.email.notifyEmail) {
    errors.push("NOTIFY_EMAIL is required");
  }

  if (errors.length > 0) {
    throw new Error(`Configuration errors:\n${errors.join("\n")}`);
  }
}

module.exports = { config, validateConfig };
