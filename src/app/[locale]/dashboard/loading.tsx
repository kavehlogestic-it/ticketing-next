import { Card, CardContent, CardHeader, Skeleton } from "@darkalpha/nova-ui";

export default function DashboardLoading() {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto">
      <main className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8">
        {/* Welcome Banner Skeleton */}
        <div className="border-border bg-surface space-y-4 rounded-lg border p-6 sm:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <Skeleton className="h-8 w-64 rounded-lg" />
              <Skeleton className="h-4 w-40 rounded-md" />
            </div>
            <div className="flex items-center gap-3">
              <Skeleton className="h-10 w-32 rounded-lg" />
              <Skeleton className="h-10 w-36 rounded-lg" />
            </div>
          </div>
        </div>

        {/* KPI Cards Skeleton Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <Skeleton className="h-4 w-24 rounded" />
                <Skeleton className="h-8 w-8 rounded-lg" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-8 w-16 rounded-md" />
                <Skeleton className="h-3 w-32 rounded" />
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Tickets Section Skeleton */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-48 rounded" />
            <Skeleton className="h-4 w-20 rounded" />
          </div>

          <div className="border-border bg-surface space-y-3 rounded-lg border p-4">
            {[1, 2, 3, 4, 5].map((row) => (
              <div
                key={row}
                className="border-border flex items-center justify-between border-b py-3 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <Skeleton className="h-5 w-12 rounded" />
                  <Skeleton className="h-5 w-48 rounded sm:w-64" />
                </div>
                <div className="flex items-center gap-3">
                  <Skeleton className="h-5 w-20 rounded-full" />
                  <Skeleton className="hidden h-4 w-24 rounded sm:block" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
