import { AuthShell } from "./auth-shell";
import { SignInForm } from "./sign-in-form";

export const SignIn = ({ redirectTo }: { redirectTo: string }) => (
  <AuthShell
    image="/auth/landscape.webp"
    imageAlt="Winter valley panorama"
    imageSide="left"
  >
    <SignInForm redirectTo={redirectTo} />
  </AuthShell>
);
