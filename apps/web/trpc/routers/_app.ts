import { createTRPCRouter } from "../init";
import { viewerRouter } from "./viewer";

export const appRouter = createTRPCRouter({
  viewer: viewerRouter,
});

export type AppRouter = typeof appRouter;
