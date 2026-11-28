"use client";

import { Button } from "@workspace/ui/components/button";
import { Field, FieldError, FieldGroup } from "@workspace/ui/components/field";
import { useState } from "react";

import { APP_NAME } from "@/lib/app-config";

export const ConsentForm = ({
  clientName,
  oauthQuery,
  scopes,
}: {
  clientName: string;
  oauthQuery: string;
  scopes: string[];
}) => {
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState(false);

  const submit = async (accept: boolean) => {
    setPending(true);
    setError(undefined);
    let redirectUri: string | undefined;

    try {
      const response = await fetch("/api/auth/oauth2/consent", {
        body: JSON.stringify({ accept, oauth_query: oauthQuery }),
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });

      if (response.ok) {
        // SAFETY: the consent endpoint returns a redirect URL on both accept and deny.
        const body = (await response.json()) as {
          redirect_uri?: string;
          url?: string;
        };

        redirectUri = body.url ?? body.redirect_uri;
      }
    } catch {
      redirectUri = undefined;
    }

    setPending(false);

    if (redirectUri) {
      window.location.href = redirectUri;

      return;
    }

    setError("Something went wrong. Please try again.");
  };

  return (
    <>
      <div className="flex flex-col gap-2 text-center md:text-left">
        <h1 className="text-2xl font-semibold tracking-tight">
          Authorize {clientName}
        </h1>
        <p className="text-muted-foreground text-sm">
          This application requests access to your {APP_NAME} account with the
          same permissions you have.
        </p>
      </div>
      {scopes.length > 0 ? (
        <ul className="text-muted-foreground list-disc space-y-1 pl-5 text-sm">
          {scopes.map((scope) => (
            <li key={scope}>{scope}</li>
          ))}
        </ul>
      ) : null}
      <FieldGroup>
        {error ? <FieldError>{error}</FieldError> : null}
        <Field orientation="horizontal">
          <Button
            disabled={pending}
            onClick={() => {
              void submit(true);
            }}
            type="button"
          >
            Allow
          </Button>
          <Button
            disabled={pending}
            onClick={() => {
              void submit(false);
            }}
            type="button"
            variant="outline"
          >
            Deny
          </Button>
        </Field>
      </FieldGroup>
    </>
  );
};
