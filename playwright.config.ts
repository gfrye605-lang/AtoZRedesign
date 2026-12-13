import { defineConfig } from '@playwright/test'
export const loopback = 'http://127.0.0.1:4189'
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  timeout: 90000,
  reporter: 'list',
  webServer: {
    command: 'node src/api/server.ts',
    env: { PORT: '4189', NODE_ENV: 'test', CONSULTATION_MODE: 'simulation' },
    url: loopback,
    reuseExistingServer: false,
  },
  use: {
    baseURL: loopback,
    serviceWorkers: 'block',
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
    trace: 'off',
    screenshot: 'off',
    video: 'off',
  },
})
