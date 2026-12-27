import { Card, CardContent, CardHeader, Skeleton } from "@darkalpha/nova-ui";

export default function NewTicketLoading() {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto">
      <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-8">
        <Skeleton className="h-7 w-36 rounded-md" />

        <Card className="shadow-md">
          <CardHeader className="border-border space-y-2 border-b pb-6">
            <Skeleton className="h-7 w-64 rounded-md" />
            <Skeleton className="h-4 w-96 rounded" />
          </CardHeader>

          <CardContent className="space-y-6 pt-6">
            <div className="space-y-2">
              <Skeleton className="h-4 w-32 rounded" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>

            <div className="space-y-2">
              <Skeleton className="h-4 w-28 rounded" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>

            <div className="space-y-2">
              <Skeleton className="h-4 w-36 rounded" />
              <Skeleton className="h-28 w-full rounded-lg" />
            </div>

            <Skeleton className="h-10 w-40 rounded-lg" />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
