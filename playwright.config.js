const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  timeout: 30000,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:3100',
    browserName: 'chromium',
    timezoneId: 'UTC',
    launchOptions: { executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] },
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['iPhone 13'], browserName: 'chromium', launchOptions: { executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] } } },
  ],
  webServer: [
    {
      command: 'DATABASE_URL=postgresql://personal_projects:local_password@localhost:5432/personal_projects?schema=public PORT=4100 AUTH_LOGIN_RATE_LIMIT=120 FRONTEND_ORIGINS=http://127.0.0.1:3100,http://127.0.0.1:3101,http://127.0.0.1:3102,http://127.0.0.1:3104,http://127.0.0.1:3105,http://127.0.0.1:3106,http://127.0.0.1:3107,http://127.0.0.1:3108,http://127.0.0.1:3109,http://127.0.0.1:3110 RESTAURANT_TIME_ZONE=UTC npm run dev:api',
      url: 'http://127.0.0.1:4100/api/health', timeout: 30000, reuseExistingServer: false,
    },
    {
      command: 'cd apps/restaurant-website && VITE_API_URL=http://127.0.0.1:4100 ../../node_modules/.bin/vite --host 127.0.0.1 --port 3100',
      url: 'http://127.0.0.1:3100', timeout: 30000, reuseExistingServer: false,
    },
    {
      command: 'cd apps/real-estate-website && VITE_API_URL=http://127.0.0.1:4100 ../../node_modules/.bin/vite --host 127.0.0.1 --port 3101',
      url: 'http://127.0.0.1:3101', timeout: 30000, reuseExistingServer: false,
    },
    {
      command: 'cd apps/ecommerce-website && VITE_API_URL=http://127.0.0.1:4100 ../../node_modules/.bin/vite --host 127.0.0.1 --port 3102',
      url: 'http://127.0.0.1:3102', timeout: 30000, reuseExistingServer: false,
    },
    {
      command: 'cd apps/education-website && VITE_API_URL=http://127.0.0.1:4100 ../../node_modules/.bin/vite --host 127.0.0.1 --port 3104',
      url: 'http://127.0.0.1:3104', timeout: 30000, reuseExistingServer: false,
    },
    {
      command: 'cd apps/hotel-website && VITE_API_URL=http://127.0.0.1:4100 ../../node_modules/.bin/vite --host 127.0.0.1 --port 3105',
      url: 'http://127.0.0.1:3105', timeout: 30000, reuseExistingServer: false,
    },
    {
      command: 'cd apps/digital-agency-website && VITE_API_URL=http://127.0.0.1:4100 ../../node_modules/.bin/vite --host 127.0.0.1 --port 3106',
      url: 'http://127.0.0.1:3106', timeout: 30000, reuseExistingServer: false,
    },
    {
      command: 'cd apps/automotive-showroom && VITE_API_URL=http://127.0.0.1:4100 ../../node_modules/.bin/vite --host 127.0.0.1 --port 3107',
      url: 'http://127.0.0.1:3107', timeout: 30000, reuseExistingServer: false,
    },
    {
      command: 'cd apps/architecture-studio && VITE_API_URL=http://127.0.0.1:4100 ../../node_modules/.bin/vite --host 127.0.0.1 --port 3108',
      url: 'http://127.0.0.1:3108', timeout: 30000, reuseExistingServer: false,
    },
    {
      command: 'cd apps/portfolio && VITE_API_URL=http://127.0.0.1:4100 ../../node_modules/.bin/vite --host 127.0.0.1 --port 3109',
      url: 'http://127.0.0.1:3109', timeout: 30000, reuseExistingServer: false,
    },
    {
      command: 'cd apps/healthcare-website && VITE_API_URL=http://127.0.0.1:4100 ../../node_modules/.bin/vite --host 127.0.0.1 --port 3110',
      url: 'http://127.0.0.1:3110', timeout: 30000, reuseExistingServer: false,
    },
  ],
});
