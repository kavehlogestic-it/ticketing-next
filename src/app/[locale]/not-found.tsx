import { Button, KavehEmptyState } from "@darkalpha/nova-ui";

import { Link } from "@/i18n/navigation";

export default function NotFound() {
  return (
    <div className="flex min-h-[50vh] flex-1 items-center justify-center p-6">
      <KavehEmptyState
        title="۴۰۴ — صفحه یافت نشد"
        description="صفحه‌ای که به دنبال آن هستید وجود ندارد یا جابه‌جا شده است."
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard">بازگشت به داشبورد</Link>
          </Button>
        }
      />
    </div>
  );
}
