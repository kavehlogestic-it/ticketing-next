"use client";

import { Button, ErrorState } from "@darkalpha/nova-ui";
import { RotateCcw } from "lucide-react";
import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Replace with your logging/monitoring integration (Sentry, etc).
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] flex-1 items-center justify-center p-6">
      <ErrorState
        title="خطایی رخ داد"
        description="در بارگذاری این صفحه مشکلی پیش آمد. لطفاً دوباره تلاش کنید."
        actions={
          <Button onClick={() => reset()} startIcon={<RotateCcw className="size-4" />}>
            تلاش مجدد
          </Button>
        }
      />
    </div>
  );
}
