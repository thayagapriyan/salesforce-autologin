/**
 * Email Service
 * Sends notification emails using Nodemailer
 */

const nodemailer = require('nodemailer');
const path = require('path');
const fs = require('fs');
const logger = require('../utils/logger');
const { config } = require('../config/config');

/**
 * Create email transporter
 */
function createTransporter() {
  return nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    secure: config.email.secure,
    auth: {
      user: config.email.user,
      pass: config.email.pass
    }
  });
}

/**
 * Send success notification email
 * @param {Object} loginResult - Result from login attempt
 */
async function sendSuccessEmail(loginResult) {
  try {
    const transporter = createTransporter();

    const attachments = [];
    
    // Attach screenshot if available
    if (loginResult.screenshotPath && fs.existsSync(loginResult.screenshotPath)) {
      attachments.push({
        filename: path.basename(loginResult.screenshotPath),
        path: loginResult.screenshotPath,
        cid: 'screenshot'
      });
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #00a1e0, #1a73e8); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 20px; border: 1px solid #e0e0e0; }
          .success-badge { background: #4caf50; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; }
          .details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
          .details table { width: 100%; border-collapse: collapse; }
          .details td { padding: 8px; border-bottom: 1px solid #eee; }
          .details td:first-child { font-weight: bold; width: 40%; }
          .footer { text-align: center; padding: 15px; color: #666; font-size: 12px; }
          .screenshot { max-width: 100%; border: 1px solid #ddd; border-radius: 8px; margin-top: 15px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>☁️ Salesforce Auto-Login</h1>
            <span class="success-badge">✓ Login Successful</span>
          </div>
          <div class="content">
            <h2>Monthly Login Completed Successfully!</h2>
            <p>Your Salesforce Developer Edition org has been accessed to keep it active.</p>
            
            <div class="details">
              <table>
                <tr>
                  <td>📅 Timestamp</td>
                  <td>${new Date(loginResult.timestamp).toLocaleString()}</td>
                </tr>
                <tr>
                  <td>👤 Username</td>
                  <td>${config.salesforce.username}</td>
                </tr>
                <tr>
                  <td>🔗 Org URL</td>
                  <td><a href="${loginResult.orgUrl}">${loginResult.orgUrl}</a></td>
                </tr>
                <tr>
                  <td>✅ Status</td>
                  <td>Active - Org will remain available</td>
                </tr>
              </table>
            </div>

            ${loginResult.screenshotPath ? '<p><strong>Screenshot Proof:</strong></p><img src="cid:screenshot" alt="Login Screenshot" class="screenshot" />' : ''}
          </div>
          <div class="footer">
            <p>This is an automated message from Salesforce Auto-Login Service</p>
            <p>Next login scheduled for the 1st of next month</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: config.email.from,
      to: config.email.notifyEmail,
      subject: '✅ Salesforce Auto-Login Successful',
      html: htmlContent,
      attachments
    };

    const result = await transporter.sendMail(mailOptions);
    logger.success(`Success notification email sent to ${config.email.notifyEmail}`);
    return result;

  } catch (error) {
    logger.error(`Failed to send success email: ${error.message}`);
    throw error;
  }
}

/**
 * Send failure notification email
 * @param {Object} loginResult - Result from failed login attempt
 */
async function sendFailureEmail(loginResult) {
  try {
    const transporter = createTransporter();

    const attachments = [];
    
    // Attach error screenshot if available
    if (loginResult.screenshotPath && fs.existsSync(loginResult.screenshotPath)) {
      attachments.push({
        filename: path.basename(loginResult.screenshotPath),
        path: loginResult.screenshotPath,
        cid: 'screenshot'
      });
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #f44336, #d32f2f); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
          .content { background: #f9f9f9; padding: 20px; border: 1px solid #e0e0e0; }
          .error-badge { background: #d32f2f; color: white; padding: 8px 16px; border-radius: 20px; display: inline-block; }
          .details { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
          .details table { width: 100%; border-collapse: collapse; }
          .details td { padding: 8px; border-bottom: 1px solid #eee; }
          .details td:first-child { font-weight: bold; width: 40%; }
          .error-message { background: #ffebee; border-left: 4px solid #f44336; padding: 15px; margin: 15px 0; }
          .footer { text-align: center; padding: 15px; color: #666; font-size: 12px; }
          .screenshot { max-width: 100%; border: 1px solid #ddd; border-radius: 8px; margin-top: 15px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>☁️ Salesforce Auto-Login</h1>
            <span class="error-badge">✗ Login Failed</span>
          </div>
          <div class="content">
            <h2>⚠️ Monthly Login Failed</h2>
            <p>The automated login to your Salesforce Developer Edition org encountered an error.</p>
            
            <div class="error-message">
              <strong>Error:</strong> ${loginResult.message}
            </div>
            
            <div class="details">
              <table>
                <tr>
                  <td>📅 Timestamp</td>
                  <td>${new Date(loginResult.timestamp).toLocaleString()}</td>
                </tr>
                <tr>
                  <td>👤 Username</td>
                  <td>${config.salesforce.username}</td>
                </tr>
                <tr>
                  <td>🔗 Login URL</td>
                  <td><a href="${config.salesforce.loginUrl}">${config.salesforce.loginUrl}</a></td>
                </tr>
              </table>
            </div>

            <h3>Recommended Actions:</h3>
            <ul>
              <li>Verify your Salesforce credentials are correct</li>
              <li>Check if your org is still active</li>
              <li>Try logging in manually to verify access</li>
              <li>Check the application logs for more details</li>
            </ul>

            ${loginResult.screenshotPath ? '<p><strong>Error Screenshot:</strong></p><img src="cid:screenshot" alt="Error Screenshot" class="screenshot" />' : ''}
          </div>
          <div class="footer">
            <p>This is an automated message from Salesforce Auto-Login Service</p>
            <p>Please address this issue before the next scheduled login</p>
          </div>
        </div>
      </body>
      </html>
    `;

    const mailOptions = {
      from: config.email.from,
      to: config.email.notifyEmail,
      subject: '❌ Salesforce Auto-Login Failed - Action Required',
      html: htmlContent,
      attachments
    };

    const result = await transporter.sendMail(mailOptions);
    logger.info(`Failure notification email sent to ${config.email.notifyEmail}`);
    return result;

  } catch (error) {
    logger.error(`Failed to send failure email: ${error.message}`);
    throw error;
  }
}

module.exports = { sendSuccessEmail, sendFailureEmail };
