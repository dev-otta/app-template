import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import { env } from "@/lib/env";

import { relations } from "./schema";

const createPool = () =>
  new Pool({
    allowExitOnIdle: true,
    connectionString: env.DATABASE_URL,
    connectionTimeoutMillis: 10_000,
    idleTimeoutMillis: 10_000,
    max: process.env.VERCEL === "1" ? 5 : 10,
  });

// SAFETY: This module owns the global slot, which keeps the dev Postgres pool reachable across hot reloads.
const globalForDb = globalThis as typeof globalThis & {
  appDbPool?: Pool;
};

export const pool =
  process.env.NODE_ENV === "production"
    ? createPool()
    : (globalForDb.appDbPool ??= createPool());

export const db = drizzle({ client: pool, relations });

export type Database = typeof db;
