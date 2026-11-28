import { Skeleton } from "@workspace/ui/components/skeleton";

export const PageLoading = () => (
  <div aria-busy="true" className="flex flex-col gap-4 p-6">
    <span className="sr-only">Loading…</span>
    <div className="flex flex-col gap-2">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="h-4 w-72 max-w-full" />
    </div>
    <Skeleton className="h-64 w-full" />
  </div>
);
