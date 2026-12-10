const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  timeout: 30000,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3100',
    browserName: 'chromium',
    launchOptions: { executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] },
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['iPhone 13'], browserName: 'chromium', launchOptions: { executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] } } },
  ],
  webServer: [
    {
      command: 'DATABASE_URL=postgresql://personal_projects:local_password@localhost:5432/personal_projects?schema=public RESTAURANT_STAFF_TOKEN=integration-only-secret-token-1234567890 PORT=4100 FRONTEND_ORIGIN=http://127.0.0.1:3100 RESTAURANT_TIME_ZONE=UTC npm run dev:api',
      url: 'http://127.0.0.1:4100/api/health', timeout: 30000, reuseExistingServer: false,
    },
    {
      command: 'cd apps/restaurant-website && VITE_API_URL=http://127.0.0.1:4100 ../../node_modules/.bin/vite --host 127.0.0.1 --port 3100',
      url: 'http://127.0.0.1:3100', timeout: 30000, reuseExistingServer: false,
    },
  ],
});
