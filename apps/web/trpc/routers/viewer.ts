import { createTRPCRouter, protectedProcedure } from "../init";

export const viewerRouter = createTRPCRouter({
  me: protectedProcedure
    .meta({
      mcp: {
        description: "Get the signed-in user's identity.",
        enabled: true,
      },
    })
    .query(({ ctx }) => ctx.session.user),
});
