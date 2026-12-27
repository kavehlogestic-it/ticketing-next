import { getLocale } from "next-intl/server";
import { Suspense } from "react";

import DashboardLoading from "@/app/[locale]/dashboard/loading";
import { AppFooter } from "@/components/layout/app-footer";
import { ResponderDashboard } from "@/features/dashboard/components/responder-dashboard";
import { UserDashboard } from "@/features/dashboard/components/user-dashboard";
import { LiveRefresh } from "@/features/tickets/components/live-refresh";
import { redirect } from "@/i18n/navigation";
import { isResponder } from "@/lib/auth/permissions";
import { getCurrentUser } from "@/lib/auth/session";
import { getAccessToken } from "@/lib/auth/token-store";
import { getTickets, getTicketStats } from "@/services/ticket-service";

const PENDING = "در انتظار بررسی";
const UNDER_REVIEW = "در حال بررسی";

async function DashboardContent() {
  const locale = await getLocale();
  const user = await getCurrentUser();
  const token = await getAccessToken();

  if (!user) {
    redirect({ href: "/", locale });
    return null;
  }

  const responder = isResponder(user);
  const byStatus = (status: string, pageSize: number) =>
    responder ? getTickets({ status, pageSize }, token) : null;

  const [ticketsData, stats, pending, underReview] = await Promise.all([
    getTickets({ page: 1, pageSize: 8 }, token),
    getTicketStats(token),
    byStatus(PENDING, 5),
    byStatus(UNDER_REVIEW, 5),
  ]);

  const count = (status: string) => stats.byStatus.find((s) => s.status === status)?.count ?? 0;

  return responder ? (
    <ResponderDashboard
      user={user}
      ticketsData={ticketsData}
      total={stats.total}
      openCount={count(PENDING)}
      underReviewCount={count(UNDER_REVIEW)}
      inProgressCount={count("در حال انجام")}
      closedCount={count("بسته شده")}
      attentionTickets={[...(pending?.items ?? []), ...(underReview?.items ?? [])]}
    />
  ) : (
    <UserDashboard
      user={user}
      ticketsData={ticketsData}
      total={stats.total}
      openCount={count(PENDING)}
      inProgressCount={count("در حال انجام")}
      closedCount={count("بسته شده")}
    />
  );
}

export default function DashboardPage() {
  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto">
      <main className="mx-auto w-full max-w-7xl px-4 py-8">
        <LiveRefresh />
        <Suspense fallback={<DashboardLoading />}>
          <DashboardContent />
        </Suspense>
      </main>
      <AppFooter />
    </div>
  );
}
