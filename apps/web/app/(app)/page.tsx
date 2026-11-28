import type { Metadata } from "next";

import { Home } from "@/features/home/home";
import { APP_NAME } from "@/lib/app-config";
import { requireSession } from "@/lib/session";
import { HydrateClient } from "@/trpc/hydrate-client";
import { prefetch, trpc } from "@/trpc/server";

export const metadata: Metadata = {
  description: APP_NAME,
  title: `Home · ${APP_NAME}`,
};

const Page = async () => {
  await requireSession();

  prefetch(trpc.viewer.me.queryOptions());

  return (
    <HydrateClient>
      <Home />
    </HydrateClient>
  );
};

export default Page;
