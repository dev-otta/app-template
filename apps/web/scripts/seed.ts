import { auth } from "@/lib/auth";

import { ensureCredentialAccount } from "./seed-account";

const DEMO_USER = {
  email: "admin@devotta.no",
  name: "Admin",
  password: "Testpassord1!",
};

const ctx = await auth.$context;

const existing = await ctx.internalAdapter.findUserByEmail(DEMO_USER.email);

if (existing) {
  await ensureCredentialAccount(ctx, {
    password: DEMO_USER.password,
    preview: false,
    userId: existing.user.id,
  });

  console.log(`✓ Demo user already exists (${DEMO_USER.email})`);
} else {
  const user = await ctx.internalAdapter.createUser(
    {
      email: DEMO_USER.email,
      emailVerified: true,
      name: DEMO_USER.name,
    },
    { method: "email-password" }
  );

  await ensureCredentialAccount(ctx, {
    password: DEMO_USER.password,
    preview: false,
    userId: user.id,
  });

  console.log(`✓ Seeded demo user (${DEMO_USER.email})`);
}

process.exit(0);
