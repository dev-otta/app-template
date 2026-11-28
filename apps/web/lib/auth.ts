import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { mcp } from "@better-auth/mcp";
import type { Auth, BetterAuthOptions, BetterAuthPlugin } from "better-auth";
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { jwt } from "better-auth/plugins";

import { db } from "@/db";
import { tables } from "@/db/schema";
import { APP_NAME } from "@/lib/app-config";
import {
  authRateLimitConfig,
  resolveIpAddressHeaders,
} from "@/lib/auth-config";
import { env, resolveTrustedOrigins } from "@/lib/env";

export const mcpResource = `${new URL(env.BETTER_AUTH_URL).origin}/api/mcp`;

const mcpPlugin: BetterAuthPlugin = mcp({
  allowDynamicClientRegistration: true,
  allowUnauthenticatedClientRegistration: true,
  consentPage: "/consent",
  loginPage: "/sign-in",
  resource: mcpResource,
});

const options = {
  advanced: {
    ipAddress: {
      ipAddressHeaders: resolveIpAddressHeaders(),
    },
  },
  appName: APP_NAME,
  baseURL: env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, { provider: "pg", schema: tables }),
  emailAndPassword: {
    disableSignUp: true,
    enabled: true,
  },
  plugins: [jwt(), mcpPlugin, nextCookies()],
  rateLimit: authRateLimitConfig,
  trustedOrigins: resolveTrustedOrigins(),
} satisfies BetterAuthOptions;

export const auth: Auth<typeof options> = betterAuth(options);
