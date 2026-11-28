"use client";

import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { Button } from "@workspace/ui/components/button";

export const PageError = ({
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) => {
  const { reset } = useQueryErrorResetBoundary();

  return (
    <div role="alert" className="flex flex-col items-start gap-3 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-sm font-medium">Something went wrong</h1>
        <p className="text-muted-foreground text-sm">
          This page could not be loaded.
        </p>
      </div>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          reset();
          retry();
        }}
      >
        Try again
      </Button>
    </div>
  );
};
