import { defineConfig } from "oxlint";
import antiSlop from "ultracite/oxlint/anti-slop";
import core from "ultracite/oxlint/core";
import { jsPluginSettings, selectJsPlugins } from "ultracite/oxlint/js-plugins";
import landmines from "ultracite/oxlint/landmines";
import next from "ultracite/oxlint/next";
import nextJsPlugins from "ultracite/oxlint/next/js-plugins";
import react from "ultracite/oxlint/react";
import shadcn from "ultracite/oxlint/shadcn";
import vitest from "ultracite/oxlint/vitest";

const jsPlugins = selectJsPlugins(["react-doctor"]);

export default defineConfig({
  extends: [
    core,
    react,
    next,
    nextJsPlugins,
    vitest,
    shadcn,
    antiSlop,
    jsPlugins,
    landmines,
  ],
  ignorePatterns: [
    ...core.ignorePatterns,
    "packages/ui/src/components/**",
    "apps/web/db/schema/auth.ts",
    "apps/web/db/migrations/**",
  ],
  jsPlugins: [
    ...jsPlugins.jsPlugins,
    ...shadcn.jsPlugins,
    ...landmines.jsPlugins,
    { name: "devotta", specifier: "./tools/oxlint-plugin-devotta.mjs" },
  ],
  rules: {
    "devotta/no-em-dash": "error",
  },
  overrides: [
    {
      files: ["apps/web/trpc/routers/**"],
      rules: {
        // SAFETY: router queries share one pg connection inside a transaction, so they cannot run in parallel.
        "react-doctor/server-sequential-independent-await": "off",
      },
    },
    {
      files: ["agents/**/tools/*.ts"],
      rules: {
        // SAFETY: eve names each tool after its file, and tool names are snake_case.
        "unicorn/filename-case": "off",
      },
    },
  ],
  settings: jsPluginSettings,
});
