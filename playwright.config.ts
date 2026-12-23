import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 60000,
  expect: {
    timeout: 5000,
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['list']
  ],
  use: {
    baseURL: process.env.BASE_URL || 'https://petstore.octoperf.com',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10000,
  },
  projects: [
    {
      name: 'chromium',
      testIgnore: '**/api/**',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testIgnore: '**/api/**',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      // Pruebas de API: no abren navegador, por eso corren una sola vez.
      name: 'api',
      testMatch: '**/api/**/*.spec.ts',
      use: {
        // La barra final es necesaria para que las rutas relativas conserven /v2.
        baseURL: process.env.API_BASE_URL || 'https://petstore.swagger.io/v2/',
        extraHTTPHeaders: { Accept: 'application/json' },
      },
    },
  ],
});
