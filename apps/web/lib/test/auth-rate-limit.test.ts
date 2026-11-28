import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { beforeAll, describe, expect, it } from "vitest";

import { authRateLimitConfig, resolveIpAddressHeaders } from "../auth-config";

const createTestInstance = (
  database: ReturnType<typeof memoryAdapter>,
  vercelEnv: Record<string, string | undefined>
) =>
  betterAuth({
    advanced: {
      ipAddress: {
        ipAddressHeaders: resolveIpAddressHeaders(vercelEnv),
      },
    },
    baseURL: "https://app.example.test",
    database,
    emailAndPassword: {
      disableSignUp: true,
      enabled: true,
    },
    rateLimit: {
      ...authRateLimitConfig,
      enabled: true,
    },
    secret: "synthetic-test-secret-for-rate-limit-regression-0001",
  });

const signInRequest = (ip: string) =>
  new Request("https://app.example.test/api/auth/sign-in/email", {
    body: JSON.stringify({
      email: "synthetic.user@example.test",
      password: "wrong-password-attempt",
    }),
    headers: {
      "content-type": "application/json",
      "x-vercel-forwarded-for": ip,
    },
    method: "POST",
  });

const createSharedTables = () => ({
  account: [],
  rateLimit: [],
  session: [],
  user: [],
  verification: [],
});

describe(resolveIpAddressHeaders, () => {
  it("prefers x-vercel-forwarded-for on Vercel only", () => {
    expect(resolveIpAddressHeaders({ VERCEL: "1" })).toStrictEqual([
      "x-vercel-forwarded-for",
      "x-forwarded-for",
    ]);
    expect(resolveIpAddressHeaders({})).toStrictEqual(["x-forwarded-for"]);
  });
});

describe("sign-in attempt limits hold across separate auth instances via shared database storage", () => {
  const ip = "203.0.113.42";
  let attempts: Response[] = [];
  let rateLimitRowsAfterAttempts: number | undefined;
  let otherClient: Response | undefined;

  beforeAll(async () => {
    const sharedTables = createSharedTables();
    const sharedDatabase = memoryAdapter(sharedTables);

    const instanceA = createTestInstance(sharedDatabase, { VERCEL: "1" });
    const instanceB = createTestInstance(sharedDatabase, { VERCEL: "1" });

    const first = await instanceA.handler(signInRequest(ip));
    const second = await instanceB.handler(signInRequest(ip));
    const third = await instanceA.handler(signInRequest(ip));
    const fourth = await instanceB.handler(signInRequest(ip));

    attempts = [first, second, third, fourth];

    rateLimitRowsAfterAttempts = sharedTables.rateLimit?.length;

    otherClient = await instanceB.handler(signInRequest("203.0.113.99"));
  });

  it("stores rate-limit counters in the database", () => {
    expect(authRateLimitConfig.storage).toBe("database");
  });

  it("lets the first three attempts through to the credential check", () => {
    const [first, second, third] = attempts;

    expect(first?.status).toBe(401);
    expect(second?.status).toBe(401);
    expect(third?.status).toBe(401);
  });

  it("throttles the fourth attempt from the same IP on the other instance", () => {
    const fourth = attempts.at(3);

    expect(fourth?.status).toBe(429);
    expect(fourth?.headers.get("x-retry-after")).toBeTruthy();
  });

  it("keeps a single shared rate-limit row for both instances", () => {
    expect(rateLimitRowsAfterAttempts).toBe(1);
  });

  it("does not throttle a different client IP", () => {
    expect(otherClient?.status).toBe(401);
  });
});

describe("unthrottled auth routes", () => {
  it("unmatched and unthrottled auth routes do not create persistent rate-limit rows", async () => {
    const sharedTables = createSharedTables();

    const sharedDatabase = memoryAdapter(sharedTables);
    const instance = createTestInstance(sharedDatabase, { VERCEL: "1" });

    const okResponse = await instance.handler(
      new Request("https://app.example.test/api/auth/ok", {
        headers: {
          "x-vercel-forwarded-for": "203.0.113.77",
        },
        method: "GET",
      })
    );

    expect(okResponse.status).toBe(200);

    const responses = await Promise.all(
      ["/api/auth/nonexistent", "/api/auth/sign-in/unknown"].map((path) =>
        instance.handler(
          new Request(`https://app.example.test${path}`, {
            headers: {
              "x-vercel-forwarded-for": "203.0.113.77",
            },
            method: "GET",
          })
        )
      )
    );

    for (const response of responses) {
      expect(response.status).toBe(404);
    }

    expect(sharedTables.rateLimit).toHaveLength(0);
  });
});

describe("MCP OAuth client registration", () => {
  it("preserves its five-per-minute rate limit", () => {
    expect(authRateLimitConfig.customRules["/oauth2/register"]).toStrictEqual({
      max: 5,
      window: 60,
    });
  });
});
