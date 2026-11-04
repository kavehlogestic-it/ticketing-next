import { Button, KavehCard } from "@darkalpha/nova-ui";
import { ArrowRight } from "lucide-react";
import { getLocale } from "next-intl/server";
import { Suspense } from "react";

import NewTicketLoading from "@/app/[locale]/tickets/new/loading";
import { getCachedTicketGroups } from "@/cache";
import { AppFooter } from "@/components/layout/app-footer";
import { TicketCreateForm } from "@/features/tickets/components/ticket-create-form";
import { Link, redirect } from "@/i18n/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getAccessToken } from "@/lib/auth/token-store";

async function NewTicketContent() {
  const locale = await getLocale();
  const user = await getCurrentUser();
  const token = await getAccessToken();

  if (!user) {
    redirect({ href: "/", locale });
  }

  let ticketGroups: Array<{ ticketGroupId: number; ticketGroupTitle: string }> = [];
  try {
    ticketGroups = await getCachedTicketGroups(token);
  } catch (error) {
    console.error("Failed to load ticket groups:", error);
  }

  return (
    <div className="space-y-6">
      <Button
        asChild
        variant="ghost"
        size="sm"
        startIcon={<ArrowRight className="size-3.5 ltr:rotate-180" />}
      >
        <Link href="/tickets">بازگشت به لیست تیکت‌ها</Link>
      </Button>

      <KavehCard
        variant="navy"
        className="shadow-md"
        eyebrow="درخواست جدید"
        title="ثبت تیکت پشتیبانی جدید"
        description="اطلاعات درخواست یا مشکل خود را با دقت ثبت نمایید تا توسط کارشناسان بررسی شود."
      >
        <div className="p-5 sm:p-6">
          <TicketCreateForm ticketGroups={ticketGroups} />
        </div>
      </KavehCard>
    </div>
  );
}

export default function NewTicketPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto">
      <main className="mx-auto w-full max-w-3xl px-4 py-8">
        <Suspense fallback={<NewTicketLoading />}>
          <NewTicketContent />
        </Suspense>
      </main>
      <AppFooter />
    </div>
  );
}
