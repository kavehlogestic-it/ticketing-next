import { Skeleton } from "@darkalpha/nova-ui";

/** Search, filters and table placeholder; shown while the results reload after a filter change. */
export function TicketsListSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Skeleton className="h-10 w-full max-w-md rounded-lg" />
        <Skeleton className="h-4 w-28 rounded" />
      </div>

      <div className="border-border bg-surface space-y-3 rounded-lg border p-4">
        {[1, 2, 3, 4, 5, 6, 7].map((row) => (
          <div
            key={row}
            className="border-border flex items-center justify-between border-b py-3.5 last:border-0"
          >
            <div className="flex items-center gap-4">
              <Skeleton className="h-4 w-12 rounded" />
              <Skeleton className="h-5 w-44 rounded sm:w-80" />
            </div>
            <div className="flex items-center gap-4">
              <Skeleton className="h-6 w-24 rounded-full" />
              <Skeleton className="hidden h-4 w-24 rounded md:block" />
              <Skeleton className="hidden h-4 w-20 rounded lg:block" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TicketsLoading() {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto">
      <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8">
        <div className="border-border flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-lg" />
            <div className="space-y-1.5">
              <Skeleton className="h-7 w-36 rounded-md" />
              <Skeleton className="h-4 w-56 rounded-md" />
            </div>
          </div>
          <Skeleton className="h-10 w-32 rounded-lg" />
        </div>

        <div className="flex items-center gap-2">
          {[1, 2, 3, 4, 5, 6].map((tab) => (
            <Skeleton key={tab} className="h-7 w-20 rounded-full" />
          ))}
        </div>

        <TicketsListSkeleton />
      </main>
    </div>
  );
}
