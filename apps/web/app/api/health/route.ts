import { Pool } from "pg";

import { resolveRevision } from "@/lib/env-config";

export const dynamic = "force-dynamic";

const timeoutMs = process.env.VERCEL === "1" ? 5000 : 2000;

const pool = new Pool({
  allowExitOnIdle: true,
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: timeoutMs,
  idleTimeoutMillis: 10_000,
  max: 1,
  query_timeout: timeoutMs,
});

export const GET = async () => {
  try {
    // WARNING: A connection alone cannot verify that migrations have run.
    await pool.query('SELECT id FROM public."user" WHERE false');

    return Response.json(
      { revision: resolveRevision(), status: "ok" },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return Response.json(
      { status: "unavailable" },
      { headers: { "Cache-Control": "no-store" }, status: 503 }
    );
  }
};
