/**
 * Salesforce Login Service
 * Automates login to Salesforce using Puppeteer
 */

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger');
const { config } = require('../config/config');

const SCREENSHOTS_DIR = path.join(__dirname, '../../screenshots');

// Ensure screenshots directory exists
if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

/**
 * Login to Salesforce
 * @returns {Promise<{success: boolean, message: string, screenshotPath?: string}>}
 */
async function loginToSalesforce() {
  let browser = null;
  
  try {
    logger.info('Starting Salesforce login process...');
    
    // Launch browser
    browser = await puppeteer.launch({
      headless: config.app.headless,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu'
      ]
    });

    const page = await browser.newPage();
    
    // Set viewport for consistent screenshots
    await page.setViewport({ width: 1920, height: 1080 });
    
    // Set user agent to avoid detection
    await page.setUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    );

    logger.info(`Navigating to Salesforce login page: ${config.salesforce.loginUrl}`);
    
    // Navigate to login page
    await page.goto(config.salesforce.loginUrl, {
      waitUntil: 'networkidle2',
      timeout: 60000
    });

    // Wait for login form
    await page.waitForSelector('#username', { timeout: 30000 });
    
    logger.info('Login page loaded. Entering credentials...');

    // Enter username
    await page.type('#username', config.salesforce.username, { delay: 50 });
    
    // Enter password
    await page.type('#password', config.salesforce.password, { delay: 50 });

    // Click login button
    await page.click('#Login');

    logger.info('Credentials submitted. Waiting for login to complete...');

    // Wait for successful login - check for common post-login elements
    try {
      await Promise.race([
        // Lightning Experience
        page.waitForSelector('.slds-global-header', { timeout: 60000 }),
        // Classic UI
        page.waitForSelector('#phHeaderLogoImage', { timeout: 60000 }),
        // Setup page
        page.waitForSelector('.setupcontent', { timeout: 60000 }),
        // Home page
        page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 60000 })
      ]);
    } catch (waitError) {
      // Check if we're on an error page or still on login page
      const currentUrl = page.url();
      const pageContent = await page.content();
      
      if (currentUrl.includes('login.salesforce.com') || pageContent.includes('Please check your username and password')) {
        throw new Error('Login failed: Invalid credentials or login page still displayed');
      }
      
      // If URL changed, assume we're logged in
      if (!currentUrl.includes('login.salesforce.com')) {
        logger.info('Login appears successful based on URL change');
      }
    }

    // Verify login success by checking URL
    const finalUrl = page.url();
    logger.info(`Current URL: ${finalUrl}`);

    if (finalUrl.includes('login.salesforce.com') && !finalUrl.includes('frontdoor')) {
      // Check for error message on page
      const errorElement = await page.$('.loginError');
      if (errorElement) {
        const errorText = await page.evaluate(el => el.textContent, errorElement);
        throw new Error(`Login failed: ${errorText}`);
      }
      throw new Error('Login failed: Still on login page');
    }

    logger.success('Successfully logged into Salesforce!');

    // Take screenshot as proof
    let screenshotPath = null;
    if (config.app.screenshotOnSuccess) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      screenshotPath = path.join(SCREENSHOTS_DIR, `login-success-${timestamp}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: false });
      logger.info(`Screenshot saved: ${screenshotPath}`);
    }

    // Close browser
    await browser.close();

    return {
      success: true,
      message: 'Successfully logged into Salesforce Developer Edition',
      screenshotPath,
      timestamp: new Date().toISOString(),
      orgUrl: finalUrl
    };

  } catch (error) {
    logger.error(`Login failed: ${error.message}`);
    
    // Take error screenshot if browser is still open
    let errorScreenshotPath = null;
    if (browser) {
      try {
        const pages = await browser.pages();
        if (pages.length > 0) {
          const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
          errorScreenshotPath = path.join(SCREENSHOTS_DIR, `login-error-${timestamp}.png`);
          await pages[0].screenshot({ path: errorScreenshotPath, fullPage: false });
          logger.info(`Error screenshot saved: ${errorScreenshotPath}`);
        }
      } catch (screenshotError) {
        logger.warn('Could not capture error screenshot');
      }
      await browser.close();
    }

    return {
      success: false,
      message: error.message,
      screenshotPath: errorScreenshotPath,
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = { loginToSalesforce };
