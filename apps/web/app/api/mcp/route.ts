import { requireMcpAuth } from "@better-auth/mcp";
import { createMcpHandler } from "@modelcontextprotocol/server";
import { eq } from "drizzle-orm";
import { createMcpServer } from "trpc-to-mcp";

import { db } from "@/db";
import { user } from "@/db/schema/auth";
import { APP_NAME } from "@/lib/app-config";
import { auth, mcpResource } from "@/lib/auth";
import { appRouter } from "@/trpc/routers/_app";

export const dynamic = "force-dynamic";

type Session = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

interface AccessTokenClaims {
  exp?: number;
  iat?: number;
  jti?: string;
  sub?: string;
}

const serveMcp = (request: Request, session: Session) => {
  const handler = createMcpHandler(
    () =>
      createMcpServer({ name: APP_NAME, version: "0.0.1" }, appRouter, {
        db,
        headers: request.headers,
        session,
      }),
    { legacy: "reject", responseMode: "json" }
  );

  return handler.fetch(request);
};

const forbidden = () => Response.json({ error: "forbidden" }, { status: 403 });

const serveOAuth = async (request: Request, claims: AccessTokenClaims) => {
  if (!claims.sub) {
    return forbidden();
  }

  const [found] = await db
    .select()
    .from(user)
    .where(eq(user.id, claims.sub))
    .limit(1);

  if (!found) {
    return forbidden();
  }

  const issuedAt = new Date((claims.iat ?? 0) * 1000);

  return serveMcp(request, {
    session: {
      createdAt: issuedAt,
      expiresAt: new Date((claims.exp ?? 0) * 1000),
      id: claims.jti ?? `oauth:${claims.sub}`,
      ipAddress: request.headers.get("x-forwarded-for"),
      token: request.headers.get("authorization")?.slice(7) ?? "",
      updatedAt: issuedAt,
      userAgent: request.headers.get("user-agent"),
      userId: found.id,
    },
    user: found,
  });
};

export const POST = async (request: Request) => {
  // WARNING: A Bearer credential must never fall back to the session cookie.
  if (request.headers.get("authorization")?.startsWith("Bearer ")) {
    return requireMcpAuth(auth, serveOAuth, { resource: mcpResource })(request);
  }

  const session = await auth.api.getSession({ headers: request.headers });

  if (session) {
    return serveMcp(request, session);
  }

  return requireMcpAuth(auth, serveOAuth, { resource: mcpResource })(request);
};
