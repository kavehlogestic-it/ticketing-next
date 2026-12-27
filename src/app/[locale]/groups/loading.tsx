import { Card, CardContent, CardHeader, Skeleton } from "@darkalpha/nova-ui";

export default function GroupsLoading() {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto">
      <main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-8">
        <div className="space-y-2">
          <Skeleton className="h-8 w-60 rounded-lg" />
          <Skeleton className="h-4 w-96 rounded" />
        </div>

        <Skeleton className="h-20 w-full rounded-lg" />

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[1, 2].map((card) => (
            <Card key={card}>
              <CardHeader className="border-border space-y-2 border-b pb-4">
                <Skeleton className="h-6 w-40 rounded" />
                <Skeleton className="h-4 w-32 rounded" />
              </CardHeader>
              <CardContent className="space-y-3 pt-4">
                {[1, 2, 3, 4, 5].map((row) => (
                  <div
                    key={row}
                    className="border-border flex items-center justify-between border-b py-2 last:border-0"
                  >
                    <Skeleton className="h-4 w-36 rounded" />
                    <Skeleton className="h-4 w-16 rounded" />
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
