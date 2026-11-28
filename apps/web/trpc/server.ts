import "server-only";
import type { FetchQueryOptions } from "@tanstack/react-query";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import { headers } from "next/headers";
import { cache } from "react";

import { createTRPCContext } from "./init";
import { makeQueryClient } from "./query-client";
import { appRouter } from "./routers/_app";

export const getQueryClient = cache(makeQueryClient);

const createContext = cache(async () =>
  createTRPCContext({ headers: await headers() })
);

export const trpc = createTRPCOptionsProxy({
  ctx: createContext,
  queryClient: getQueryClient,
  router: appRouter,
});

export const prefetch = <TData, TError, TQueryKey extends readonly unknown[]>(
  queryOptions: FetchQueryOptions<TData, TError, TData, TQueryKey>
) => {
  void getQueryClient().prefetchQuery(queryOptions);
};
