import { getSessionCookie } from "better-auth/cookies";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export const proxy = (req: NextRequest) => {
  if (getSessionCookie(req)) {
    return NextResponse.next();
  }

  const { pathname, search } = req.nextUrl;
  const signIn = new URL("/sign-in", req.url);
  signIn.searchParams.set("redirect", `${pathname}${search}`);

  return NextResponse.redirect(signIn);
};

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|sign-in|sign-up|.*\\..*).*)"],
};
