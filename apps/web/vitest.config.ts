import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    env: {
      BETTER_AUTH_SECRET: "unit-test-secret-at-least-32-characters-long",
      BETTER_AUTH_URL: "http://localhost:3000",
      // WARNING: Nothing listens on port 1. Unit tests must not depend on a database.
      DATABASE_URL: "postgres://devotta:devotta@127.0.0.1:1/devotta",
    },
    environment: "node",
    exclude: [...configDefaults.exclude, "e2e/**", ".next/**"],
    include: ["**/test/**/*.test.{ts,tsx}"],
  },
});
