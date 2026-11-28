interface CredentialAccount {
  id: string;
  password?: string | null;
}

interface SeedAuthContext {
  internalAdapter: {
    findCredentialAccount: (
      userId: string
    ) => Promise<CredentialAccount | null>;
    linkAccount: (account: {
      accountId: string;
      password: string;
      providerId: string;
      userId: string;
    }) => Promise<CredentialAccount | null>;
    updateAccount: (
      id: string,
      data: { password: string }
    ) => Promise<CredentialAccount | null>;
  };
  password: {
    hash: (password: string) => Promise<string>;
    verify: (data: { hash: string; password: string }) => Promise<boolean>;
  };
}

// WARNING: Preview seeds must repair missing credentials and synchronize the announced password.
export const ensureCredentialAccount = async (
  ctx: SeedAuthContext,
  options: { password: string; preview: boolean; userId: string }
) => {
  const account = await ctx.internalAdapter.findCredentialAccount(
    options.userId
  );

  if (!account) {
    await ctx.internalAdapter.linkAccount({
      accountId: options.userId,
      password: await ctx.password.hash(options.password),
      providerId: "credential",
      userId: options.userId,
    });

    return;
  }

  const current = account.password ?? null;

  const matches =
    current !== null &&
    (await ctx.password.verify({
      hash: current,
      password: options.password,
    }));

  if (current === null || (options.preview && !matches)) {
    await ctx.internalAdapter.updateAccount(account.id, {
      password: await ctx.password.hash(options.password),
    });
  }
};
