import { FieldDescription } from "@workspace/ui/components/field";
import Link from "next/link";

import { APP_NAME } from "@/lib/app-config";

import { AuthShell } from "./auth-shell";

export const SignUp = () => (
  <AuthShell
    image="/auth/landscape.webp"
    imageAlt="Winter valley panorama"
    imageSide="right"
  >
    <div className="flex flex-col gap-2 text-center md:text-left">
      <h1 className="text-2xl font-semibold tracking-tight">
        {APP_NAME} is invitation-only
      </h1>
      <p className="text-muted-foreground text-sm">
        New accounts are created by an admin.
      </p>
    </div>
    <p className="text-muted-foreground text-sm">
      If you need access, reach out to an admin and they&apos;ll set up an
      account for you.
    </p>
    <FieldDescription className="text-center">
      Already have an account? <Link href="/sign-in">Sign in</Link>
    </FieldDescription>
  </AuthShell>
);
