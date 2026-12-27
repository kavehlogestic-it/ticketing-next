import { Skeleton } from "@darkalpha/nova-ui";

export default function TicketDetailLoading() {
  return (
    <div className="bg-background flex h-full min-h-0 flex-1 flex-col overflow-hidden">
      {/* Sticky Ticket Header Skeleton */}
      <header className="bg-surface z-10 shrink-0 border-b px-4 py-3 shadow-xs sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Skeleton className="h-8 w-8 rounded-lg" />
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-16 rounded" />
                <Skeleton className="h-5 w-24 rounded-full" />
              </div>
              <Skeleton className="h-5 w-64 rounded sm:w-96" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
        </div>
      </header>

      {/* Main Workspace Body Skeleton */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        {/* Left Column: Chat Conversation Thread Skeleton */}
        <section className="bg-background/90 flex min-h-0 min-w-0 flex-1 flex-col space-y-4 p-4 sm:p-6">
          <div className="bg-surface space-y-3 rounded-2xl border p-5">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2.5">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="space-y-1">
                  <Skeleton className="h-4 w-28 rounded" />
                  <Skeleton className="h-3 w-20 rounded" />
                </div>
              </div>
              <Skeleton className="h-5 w-20 rounded" />
            </div>
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="h-4 w-3/4 rounded" />
          </div>

          {/* Chat bubble skeletons */}
          <div className="my-3 flex items-start justify-end gap-3">
            <div className="bg-surface w-72 max-w-[70%] space-y-2 rounded-2xl border p-4">
              <Skeleton className="h-3 w-24 rounded" />
              <Skeleton className="h-4 w-full rounded" />
            </div>
            <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
          </div>

          <div className="my-3 flex items-start justify-start gap-3">
            <Skeleton className="h-8 w-8 shrink-0 rounded-full" />
            <div className="bg-surface w-80 max-w-[70%] space-y-2 rounded-2xl border p-4">
              <Skeleton className="h-3 w-28 rounded" />
              <Skeleton className="h-4 w-full rounded" />
              <Skeleton className="h-4 w-4/5 rounded" />
            </div>
          </div>

          {/* Composer Skeleton */}
          <div className="bg-surface mt-auto flex items-center gap-2 rounded-lg border-t p-3">
            <Skeleton className="h-10 flex-1 rounded-lg" />
            <Skeleton className="h-10 w-10 shrink-0 rounded-lg" />
          </div>
        </section>

        {/* Right Column: Desktop Info Panel Skeleton */}
        <aside className="border-border bg-surface hidden h-full w-80 shrink-0 flex-col space-y-6 border-s p-5 lg:flex lg:w-96">
          <div className="space-y-3">
            <Skeleton className="h-4 w-28 rounded" />
            <div className="flex gap-2">
              <Skeleton className="h-9 flex-1 rounded-lg" />
              <Skeleton className="h-9 flex-1 rounded-lg" />
            </div>
          </div>

          <div className="space-y-3 border-t pt-4">
            <Skeleton className="h-4 w-28 rounded" />
            <div className="space-y-2.5">
              <Skeleton className="h-4 w-full rounded" />
              <Skeleton className="h-4 w-full rounded" />
              <Skeleton className="h-4 w-full rounded" />
              <Skeleton className="h-4 w-full rounded" />
            </div>
          </div>

          <div className="space-y-3 border-t pt-4">
            <Skeleton className="h-4 w-28 rounded" />
            <div className="space-y-2.5">
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
