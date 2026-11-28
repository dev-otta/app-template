import { TRPCError } from "@trpc/server";
import { describe, expect, it, vi } from "vitest";

import { db } from "@/db";

import {
  createTRPCContext,
  createTRPCRouter,
  protectedProcedure,
} from "../init";
import { appRouter } from "../routers/_app";

const anonymousContext = () => ({
  db,
  headers: new Headers(),
  session: null,
});

describe(createTRPCContext, () => {
  it("returns a null session, the request headers and the database when signed out", async () => {
    const headers = new Headers();
    const ctx = await createTRPCContext({ headers });

    expect(ctx.session).toBeNull();
    expect(ctx.headers).toBe(headers);
    expect(ctx.db).toBe(db);
  });
});

describe("protectedProcedure with an anonymous caller", () => {
  it("rejects anonymous callers with UNAUTHORIZED before the resolver runs", async () => {
    const reached = vi.fn<() => void>();

    const testRouter = createTRPCRouter({
      me: protectedProcedure.query(({ ctx }) => {
        reached();

        return ctx.session.user.id;
      }),
    });

    const call = testRouter.createCaller(anonymousContext()).me();

    await expect(call).rejects.toBeInstanceOf(TRPCError);
    await expect(call).rejects.toHaveProperty("code", "UNAUTHORIZED");
    expect(reached).not.toHaveBeenCalled();
  });
});

describe("appRouter viewer.me", () => {
  it("rejects anonymous callers with UNAUTHORIZED", async () => {
    const call = appRouter.createCaller(anonymousContext()).viewer.me();

    await expect(call).rejects.toBeInstanceOf(TRPCError);
    await expect(call).rejects.toHaveProperty("code", "UNAUTHORIZED");
  });
});
