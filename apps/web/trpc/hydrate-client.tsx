import "server-only";
import { dehydrate, HydrationBoundary } from "@tanstack/react-query";

import { getQueryClient } from "./server";

export const HydrateClient = ({ children }: { children: React.ReactNode }) => (
  <HydrationBoundary state={dehydrate(getQueryClient())}>
    {children}
  </HydrationBoundary>
);
