import type { Metadata } from "next";

import { SignUp } from "@/features/auth/sign-up";
import { APP_NAME } from "@/lib/app-config";

export const metadata: Metadata = { title: `Request access · ${APP_NAME}` };

const SignUpPage = () => <SignUp />;

export default SignUpPage;
