import { z } from "zod";

const normalizeOrigin = (hostOrUrl: string) =>
  hostOrUrl.startsWith("http://") || hostOrUrl.startsWith("https://")
    ? hostOrUrl
    : `https://${hostOrUrl}`;

export const resolveAppUrl = (
  source: Record<string, string | undefined> = process.env
) => {
  if (source.BETTER_AUTH_URL) {
    return source.BETTER_AUTH_URL;
  }

  if (source.VERCEL === "1") {
    const host =
      source.VERCEL_ENV === "production"
        ? (source.VERCEL_PROJECT_PRODUCTION_URL ?? source.VERCEL_URL)
        : source.VERCEL_URL;

    if (host) {
      return normalizeOrigin(host);
    }
  }
};

export const resolveTrustedOrigins = (
  source: Record<string, string | undefined> = process.env
) => {
  if (source.VERCEL !== "1" || source.VERCEL_ENV !== "preview") {
    return [];
  }

  const origins = new Set<string>();

  for (const host of [source.VERCEL_URL, source.VERCEL_BRANCH_URL]) {
    if (host) {
      origins.add(new URL(normalizeOrigin(host)).origin);
    }
  }

  return [...origins];
};

export const resolveRevision = (
  source: Record<string, string | undefined> = process.env
) => source.REVISION ?? source.VERCEL_GIT_COMMIT_SHA ?? "development";

const schema = z.object({
  BETTER_AUTH_URL: z.url(),
  DATABASE_URL: z.url(),
  DATABASE_URL_UNPOOLED: z.url().optional(),
});

const optionalString = (value: string | undefined) =>
  value?.trim() || undefined;

export const parseEnv = (
  source: Record<string, string | undefined> = process.env
) =>
  schema.parse({
    BETTER_AUTH_URL: resolveAppUrl(source),
    DATABASE_URL: source.DATABASE_URL,
    DATABASE_URL_UNPOOLED: optionalString(source.DATABASE_URL_UNPOOLED),
  });
