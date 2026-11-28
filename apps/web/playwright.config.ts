import { defineConfig, devices } from "@playwright/test";

const port = 3210;
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  forbidOnly: Boolean(process.env.CI),
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  reporter: process.env.CI ? "github" : "list",
  retries: process.env.CI ? 1 : 0,
  testDir: "./e2e",
  use: { baseURL, trace: "on-first-retry" },
  webServer: {
    command: `pnpm build && pnpm start --port ${port}`,
    env: { BETTER_AUTH_URL: baseURL },
    reuseExistingServer: false,
    timeout: 180_000,
    url: `${baseURL}/sign-in`,
  },
});
