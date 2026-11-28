import { defineConfig } from "drizzle-kit";

process.loadEnvFile();

export default defineConfig({
  dbCredentials: {
    url: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || "",
  },
  dialect: "postgresql",
  out: "./db/migrations",
  schema: "./db/schema",
  strict: true,
});
