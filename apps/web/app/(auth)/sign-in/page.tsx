import type { Metadata } from "next";
import { z } from "zod";

import { SignIn } from "@/features/auth/sign-in";
import { APP_NAME } from "@/lib/app-config";

export const metadata: Metadata = { title: `Sign in · ${APP_NAME}` };

const SignInPage = async ({ searchParams }: PageProps<"/sign-in">) => {
  const params = await searchParams;

  const pairs = Object.entries(params).flatMap(([key, value]) =>
    (Array.isArray(value) ? value : [value ?? ""]).map((v) => [key, v])
  );

  const redirectTo = z.string().safeParse(params.sig).data
    ? `/api/auth/oauth2/authorize?${new URLSearchParams(pairs).toString()}`
    : (z.string().safeParse(params.redirect).data ?? "/");

  return <SignIn redirectTo={redirectTo} />;
};

export default SignInPage;
