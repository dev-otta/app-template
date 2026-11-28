import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";
import type { McpMeta } from "trpc-to-mcp";
import { z } from "zod";

import { db } from "@/db";
import { auth } from "@/lib/auth";

export const createTRPCContext = async (opts: { headers: Headers }) => {
  const session = await auth.api.getSession({ headers: opts.headers });

  return { db, headers: opts.headers, session };
};

export type TRPCContext = Awaited<ReturnType<typeof createTRPCContext>>;

const t = initTRPC
  .context<TRPCContext>()
  .meta<McpMeta>()
  .create({
    errorFormatter: (opts) => ({
      ...opts.shape,
      data: {
        ...opts.shape.data,
        zodError:
          opts.error.cause instanceof z.ZodError
            ? z.flattenError(opts.error.cause)
            : null,
      },
    }),
    transformer: superjson,
  });

export const createTRPCRouter = t.router;

export const publicProcedure = t.procedure;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (!ctx.session) {
    throw new TRPCError({ code: "UNAUTHORIZED" });
  }

  return next({ ctx: { ...ctx, session: ctx.session } });
});
