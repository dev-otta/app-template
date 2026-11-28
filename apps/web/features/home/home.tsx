"use client";

import { useSuspenseQuery } from "@tanstack/react-query";

import { useTRPC } from "@/trpc/client";

export const Home = () => {
  const trpc = useTRPC();
  const { data: viewer } = useSuspenseQuery(trpc.viewer.me.queryOptions());

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-4 py-10 md:px-8 md:py-14">
      <h1 className="text-3xl font-medium tracking-tight text-balance md:text-4xl">
        Welcome, {viewer.name}
      </h1>
      <p className="text-muted-foreground text-sm">
        This is the start of something new. Add your first feature to get going.
      </p>
    </div>
  );
};
