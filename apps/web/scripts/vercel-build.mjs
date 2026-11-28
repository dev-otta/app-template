import { spawnSync } from "node:child_process";

const run = (command, args) => {
  const result = spawnSync(command, args, {
    env: process.env,
    stdio: "inherit",
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
};

if (process.env.SKIP_DB_MIGRATIONS !== "true") {
  run(process.execPath, ["scripts/migrate.mjs"]);
}

run("pnpm", ["exec", "next", "build"]);
