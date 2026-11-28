import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { z } from "zod";

import { db } from "@/db";
import { oauthClient } from "@/db/schema/auth";
import { AuthShell } from "@/features/auth/auth-shell";
import { ConsentForm } from "@/features/auth/consent-form";
import { APP_NAME } from "@/lib/app-config";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: `Authorize · ${APP_NAME}` };

const ConsentPage = async ({ searchParams }: PageProps<"/consent">) => {
  const params = await searchParams;

  const query = new URLSearchParams(
    Object.entries(params).flatMap(([key, value]) =>
      (Array.isArray(value) ? value : [value ?? ""]).map((v) => [key, v])
    )
  ).toString();

  if (!(await getSession())) {
    redirect(`/sign-in?redirect=${encodeURIComponent(`/consent?${query}`)}`);
  }

  const clientId = z.string().safeParse(params.client_id).data;
  const scope = z.string().safeParse(params.scope).data ?? "";

  const [client] = clientId
    ? await db
        .select({ name: oauthClient.name, uri: oauthClient.uri })
        .from(oauthClient)
        .where(eq(oauthClient.clientId, clientId))
        .limit(1)
    : [];

  return (
    <AuthShell image="/auth/landscape.webp" imageAlt="Winter valley panorama">
      <ConsentForm
        clientName={client?.name ?? client?.uri ?? clientId ?? "An MCP client"}
        oauthQuery={query}
        scopes={scope.split(" ").filter(Boolean)}
      />
    </AuthShell>
  );
};

export default ConsentPage;
