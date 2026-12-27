import { Skeleton } from "@darkalpha/nova-ui";

export default function AccountsLoading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-20 w-full rounded-lg" />
      <Skeleton className="h-96 w-full rounded-lg" />
    </div>
  );
}
