# Salesforce Auto-Login

A Node.js application that automatically logs into your Salesforce Developer Edition organization monthly to keep it active, with email notifications on login success or failure.

## 🌟 Features

- **Automated Monthly Login** - Keeps your Developer Edition org active
- **Email Notifications** - Beautiful HTML emails with login proof screenshots
- **Flexible Scheduling** - Configurable cron schedule
- **Error Handling** - Comprehensive error detection with failure alerts
- **Screenshot Capture** - Visual proof of successful logins
- **Logging** - File and console logging for debugging

## 📋 Prerequisites

- [Node.js](https://nodejs.org/) 18.x or higher
- A Salesforce Developer Edition account
- SMTP email credentials (Gmail, SendGrid, etc.)

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy the example environment file and edit with your credentials:

```bash
copy .env.example .env
```

Edit `.env` with your settings:

```env
# Salesforce Credentials
SF_USERNAME=your_username@example.com
SF_PASSWORD=your_password
SF_LOGIN_URL=https://login.salesforce.com

# Email SMTP (Gmail example)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
NOTIFY_EMAIL=recipient@example.com
```

### 3. Run the Application

**Start Scheduled Service (runs on 1st of each month):**

```bash
npm start
```

**Run Immediate Login (for testing):**

```bash
npm run login-now
```

## 📧 Email Setup

### Gmail Configuration

1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Enable 2-Step Verification if not already enabled
3. Go to [App Passwords](https://myaccount.google.com/apppasswords)
4. Generate a new app password for "Mail"
5. Use this password as `SMTP_PASS` in your `.env` file

### Other Email Providers

| Provider | SMTP Host           | Port |
| -------- | ------------------- | ---- |
| Gmail    | smtp.gmail.com      | 587  |
| Outlook  | smtp.office365.com  | 587  |
| Yahoo    | smtp.mail.yahoo.com | 587  |
| SendGrid | smtp.sendgrid.net   | 587  |

## ⚙️ Configuration Options

| Variable                | Description              | Default                          |
| ----------------------- | ------------------------ | -------------------------------- |
| `SF_USERNAME`           | Salesforce username      | Required                         |
| `SF_PASSWORD`           | Salesforce password      | Required                         |
| `SF_LOGIN_URL`          | Login page URL           | `https://login.salesforce.com`   |
| `SMTP_HOST`             | Email server host        | `smtp.gmail.com`                 |
| `SMTP_PORT`             | Email server port        | `587`                            |
| `SMTP_SECURE`           | Use TLS/SSL              | `false`                          |
| `SMTP_USER`             | Email username           | Required                         |
| `SMTP_PASS`             | Email password           | Required                         |
| `NOTIFY_EMAIL`          | Recipient email          | Required                         |
| `EMAIL_FROM`            | Sender display name      | Uses `SMTP_USER`                 |
| `CRON_SCHEDULE`         | Cron expression          | `0 9 1 * *` (1st of month, 9 AM) |
| `HEADLESS`              | Run browser headlessly   | `true`                           |
| `SCREENSHOT_ON_SUCCESS` | Capture login screenshot | `true`                           |

## 📅 Cron Schedule Format

```
┌────────────── minute (0 - 59)
│ ┌──────────── hour (0 - 23)
│ │ ┌────────── day of month (1 - 31)
│ │ │ ┌──────── month (1 - 12)
│ │ │ │ ┌────── day of week (0 - 7, 0 and 7 are Sunday)
│ │ │ │ │
* * * * *
```

**Examples:**

- `0 9 1 * *` - 1st of every month at 9:00 AM
- `0 0 1,15 * *` - 1st and 15th at midnight
- `0 8 * * 1` - Every Monday at 8:00 AM

## 📂 Project Structure

```
salesforce-autologin/
├── src/
│   ├── config/
│   │   └── config.js          # Configuration loader
│   ├── services/
│   │   ├── salesforceLogin.js # Login automation
│   │   ├── emailService.js    # Email notifications
│   │   └── scheduler.js       # Cron scheduler
│   ├── utils/
│   │   └── logger.js          # Logging utility
│   └── index.js               # Main entry point
├── logs/                       # Application logs
├── screenshots/                # Login screenshots
├── .env                        # Your configuration (not in git)
├── .env.example                # Configuration template
├── package.json                # Dependencies
└── README.md                   # This file
```

## 🚀 GitHub Actions (Recommended)

The easiest way to run this application is via **GitHub Actions** - no server needed!

### Setup Steps

1. **Push this repository to GitHub**

2. **Add Secrets** in your repository:

   - Go to **Settings** → **Secrets and variables** → **Actions**
   - Click **New repository secret** and add each of these:

   | Secret Name    | Description                              |
   | -------------- | ---------------------------------------- |
   | `SF_USERNAME`  | Your Salesforce username                 |
   | `SF_PASSWORD`  | Your Salesforce password                 |
   | `SF_LOGIN_URL` | `https://login.salesforce.com`           |
   | `SMTP_HOST`    | `smtp.gmail.com` (or your provider)      |
   | `SMTP_PORT`    | `587`                                    |
   | `SMTP_SECURE`  | `false`                                  |
   | `SMTP_USER`    | Your email address                       |
   | `SMTP_PASS`    | Your email app password                  |
   | `NOTIFY_EMAIL` | Where to receive notifications           |
   | `EMAIL_FROM`   | `Salesforce Auto-Login <your@email.com>` |

3. **That's it!** The workflow will:
   - Run automatically on the **1st of every month at 9:00 AM UTC**
   - Can be triggered manually from the **Actions** tab

### Manual Trigger

1. Go to **Actions** tab in your repository
2. Select **Salesforce Auto-Login** workflow
3. Click **Run workflow**

### View Results

After each run, check the **Actions** tab for:

- ✅ Success/failure status
- 📸 Screenshots (uploaded as artifacts)
- 📋 Logs (uploaded as artifacts)

---

## 🖥️ Running as Windows Service (Optional)

To run this application as a Windows service that starts automatically:

### Using PM2 (Recommended)

1. Install PM2 globally:

   ```bash
   npm install -g pm2
   npm install -g pm2-windows-startup
   ```

2. Start the application with PM2:

   ```bash
   pm2 start src/index.js --name salesforce-autologin
   ```

3. Configure PM2 to start on Windows boot:
   ```bash
   pm2-startup install
   pm2 save
   ```

### Using Task Scheduler

1. Open Task Scheduler
2. Create a new task
3. Set trigger: "At startup"
4. Set action: Run `node` with arguments `src/index.js`
5. Set "Start in" to your project directory

## 🔧 Troubleshooting

### Login Fails

- Verify your Salesforce credentials are correct
- Check if your org requires IP whitelisting
- Try setting `HEADLESS=false` to see the browser
- Check the `logs/` folder for detailed error messages

### Email Not Sending

- Verify SMTP credentials
- For Gmail, ensure you're using an App Password
- Check if your email provider blocks automated emails
- Verify `NOTIFY_EMAIL` is set correctly

### Browser Issues

If Puppeteer has issues, try:

```bash
# Reinstall Puppeteer
npm uninstall puppeteer
npm install puppeteer
```

## 📝 License

MIT License - feel free to use and modify as needed.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit issues and pull requests.
