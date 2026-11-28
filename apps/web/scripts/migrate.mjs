import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";

const connectionString =
  process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "Missing database connection string: set DATABASE_URL_UNPOOLED or DATABASE_URL"
  );
}

const client = new Client({
  connectionString,
  connectionTimeoutMillis: 10_000,
  statement_timeout: 300_000,
});

try {
  await client.connect();
  // WARNING: The session lock also protects migrations started outside the deploy script.
  await client.query("SELECT pg_advisory_lock(741963852)");
  await migrate(drizzle({ client }), { migrationsFolder: "./db/migrations" });
  console.log("Database migrations completed");
} finally {
  await client.end();
}
