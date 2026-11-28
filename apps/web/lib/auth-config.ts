import type { BetterAuthOptions } from "better-auth";

export const resolveIpAddressHeaders = (
  source: Record<string, string | undefined> = process.env
) =>
  source.VERCEL === "1"
    ? ["x-vercel-forwarded-for", "x-forwarded-for"]
    : ["x-forwarded-for"];

export const authRateLimitConfig = {
  customRules: {
    "/change-email": { max: 3, window: 10 },
    "/change-password": { max: 3, window: 10 },
    "/forget-password": { max: 3, window: 60 },
    "/oauth2/authorize": { max: 30, window: 60 },
    "/oauth2/client/rotate-keys": { max: 5, window: 60 },
    "/oauth2/introspect": { max: 100, window: 60 },
    "/oauth2/register": { max: 5, window: 60 },
    "/oauth2/revoke": { max: 30, window: 60 },
    "/oauth2/token": { max: 20, window: 60 },
    "/oauth2/userinfo": { max: 60, window: 60 },
    "/request-password-reset": { max: 3, window: 60 },
    "/send-verification-email": { max: 3, window: 60 },
    "/sign-in/email": { max: 3, window: 10 },
    "/sign-in/social": { max: 3, window: 10 },
    "/sign-up/email": { max: 3, window: 10 },
    "/**": false,
  },
  storage: "database",
} satisfies NonNullable<BetterAuthOptions["rateLimit"]>;
