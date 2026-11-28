import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import {
  parseEnv,
  resolveAppUrl,
  resolveRevision,
  resolveTrustedOrigins,
} from "../env-config";

describe(resolveAppUrl, () => {
  it("prefers explicit BETTER_AUTH_URL over Vercel variables", () => {
    expect(
      resolveAppUrl({
        BETTER_AUTH_URL: "https://app.example.test",
        VERCEL: "1",
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "app-alt.vercel.app",
        VERCEL_URL: "app-abc.vercel.app",
      })
    ).toBe("https://app.example.test");
  });

  it("uses VERCEL_PROJECT_PRODUCTION_URL on Vercel production", () => {
    expect(
      resolveAppUrl({
        VERCEL: "1",
        VERCEL_ENV: "production",
        VERCEL_PROJECT_PRODUCTION_URL: "app.example.test",
        VERCEL_URL: "app-abc.vercel.app",
      })
    ).toBe("https://app.example.test");
  });

  it("uses VERCEL_URL on Vercel preview", () => {
    expect(
      resolveAppUrl({
        VERCEL: "1",
        VERCEL_ENV: "preview",
        VERCEL_PROJECT_PRODUCTION_URL: "app.example.test",
        VERCEL_URL: "app-git-feat.vercel.app",
      })
    ).toBe("https://app-git-feat.vercel.app");
  });

  it("ignores VERCEL_URL outside Vercel", () => {
    expect(
      resolveAppUrl({
        VERCEL_URL: "app-git-feat.vercel.app",
      })
    ).toBeUndefined();
  });
});

describe(resolveTrustedOrigins, () => {
  it("returns deduplicated preview origins only in Vercel preview", () => {
    expect(
      resolveTrustedOrigins({
        VERCEL: "1",
        VERCEL_BRANCH_URL: "app-git-branch.vercel.app",
        VERCEL_ENV: "preview",
        VERCEL_URL: "app-deploy-123.vercel.app",
      })
    ).toStrictEqual([
      "https://app-deploy-123.vercel.app",
      "https://app-git-branch.vercel.app",
    ]);

    expect(
      resolveTrustedOrigins({
        VERCEL: "1",
        VERCEL_BRANCH_URL: "app-same.vercel.app",
        VERCEL_ENV: "preview",
        VERCEL_URL: "app-same.vercel.app",
      })
    ).toStrictEqual(["https://app-same.vercel.app"]);

    expect(
      resolveTrustedOrigins({
        VERCEL: "1",
        VERCEL_ENV: "production",
        VERCEL_URL: "app-prod.vercel.app",
      })
    ).toStrictEqual([]);
  });
});

describe(resolveRevision, () => {
  it("prefers REVISION, then VERCEL_GIT_COMMIT_SHA, then development", () => {
    expect(
      resolveRevision({
        REVISION: "explicit-sha",
        VERCEL_GIT_COMMIT_SHA: "vercel-sha",
      })
    ).toBe("explicit-sha");
    expect(resolveRevision({ VERCEL_GIT_COMMIT_SHA: "vercel-sha" })).toBe(
      "vercel-sha"
    );
    expect(resolveRevision({})).toBe("development");
  });
});

describe(parseEnv, () => {
  it("accepts optional DATABASE_URL_UNPOOLED and normalizes empty strings", () => {
    const withUnpooled = parseEnv({
      DATABASE_URL:
        "postgres://user:pass@ep-pooler.eu-central-1.aws.neon.tech/db",
      DATABASE_URL_UNPOOLED:
        "postgres://user:pass@ep.eu-central-1.aws.neon.tech/db",
      VERCEL: "1",
      VERCEL_ENV: "preview",
      VERCEL_URL: "app-preview.vercel.app",
    });

    expect(withUnpooled.BETTER_AUTH_URL).toBe("https://app-preview.vercel.app");
    expect(withUnpooled.DATABASE_URL_UNPOOLED).toBe(
      "postgres://user:pass@ep.eu-central-1.aws.neon.tech/db"
    );

    const withoutUnpooled = parseEnv({
      BETTER_AUTH_URL: "http://localhost:3000",
      DATABASE_URL: "postgres://devotta:devotta@localhost:5436/devotta",
      DATABASE_URL_UNPOOLED: "",
    });

    expect(withoutUnpooled.DATABASE_URL_UNPOOLED).toBeUndefined();
  });

  it("rejects missing app URL when neither BETTER_AUTH_URL nor Vercel URL is set", () => {
    expect(() =>
      parseEnv({
        DATABASE_URL: "postgres://devotta:devotta@localhost:5436/devotta",
      })
    ).toThrow(ZodError);
  });
});
