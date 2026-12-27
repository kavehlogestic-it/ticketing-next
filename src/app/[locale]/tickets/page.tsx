import { Alert, Button, KavehPageHeader } from "@darkalpha/nova-ui";
import { Plus } from "lucide-react";
import { getLocale } from "next-intl/server";
import { type ReactNode, Suspense } from "react";

import { TicketsListSkeleton } from "@/app/[locale]/tickets/loading";
import { getCachedUserGroups } from "@/cache";
import { EmptyState } from "@/components/common/empty-state";
import { AppFooter } from "@/components/layout/app-footer";
import { TicketStatusTabs } from "@/features/tickets/components/filters/ticket-status-tabs";
import { LiveRefresh } from "@/features/tickets/components/live-refresh";
import { TicketCard } from "@/features/tickets/components/ticket-card";
import { TicketFilters } from "@/features/tickets/components/ticket-filters";
import { TicketTable } from "@/features/tickets/components/ticket-table";
import { Link, redirect } from "@/i18n/navigation";
import { isResponder, isTicketIssuer } from "@/lib/auth/permissions";
import { getCurrentUser } from "@/lib/auth/session";
import { getAccessToken } from "@/lib/auth/token-store";
import { getTickets } from "@/services/ticket-service";
import type { PaginatedTickets, UserGroup } from "@/types/ticket";
import { parsePositiveInt } from "@/utils/number";

interface TicketsContentProps {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    status?: string;
    search?: string;
    userGroupType?: string;
  }>;
}

async function TicketsContent({ searchParams }: TicketsContentProps) {
  const locale = await getLocale();
  const user = await getCurrentUser();
  const token = await getAccessToken();

  if (!user) {
    redirect({ href: "/", locale });
    return null;
  }

  const params = await searchParams;
  const page = parsePositiveInt(params.page, 1, 1_000_000);
  const pageSize = parsePositiveInt(params.pageSize, 20, 100);
  const status = params.status || "";
  const search = params.search || "";
  const userGroupType = params.userGroupType || "";

  const responder = isResponder(user);
  const issuer = isTicketIssuer(user);

  let ticketsData: PaginatedTickets = { total: 0, page: 1, pageSize: 20, items: [] };
  let userGroups: UserGroup[] = [];
  let fetchError: string | null = null;

  try {
    const [ticketsResult, groupsResult] = await Promise.allSettled([
      getTickets(
        {
          page,
          pageSize,
          status: status || undefined,
          search: search || undefined,
          userGroupType: responder ? userGroupType || undefined : undefined,
        },
        token,
      ),
      responder ? getCachedUserGroups(token) : Promise.resolve([]),
    ]);

    if (ticketsResult.status === "fulfilled") {
      ticketsData = ticketsResult.value;
    } else {
      fetchError =
        ticketsResult.reason instanceof Error
          ? ticketsResult.reason.message
          : "خطا در دریافت لیست تیکت‌ها";
    }

    if (groupsResult.status === "fulfilled") {
      userGroups = groupsResult.value;
    }
  } catch (err) {
    fetchError = err instanceof Error ? err.message : "خطا در دریافت لیست تیکت‌ها";
  }

  const newTicketButton = issuer ? <NewTicketButton /> : null;

  return (
    // Fades in each time a filter or tab change brings new results.
    <div className="animate-nv-fade-in space-y-6">
      <TicketFilters
        total={ticketsData.total}
        page={ticketsData.page}
        pageSize={ticketsData.pageSize}
        currentSearch={search}
        currentUserGroupType={userGroupType}
        userGroups={userGroups}
        showUserGroupFilter={responder}
      />

      {fetchError ? <Alert variant="danger">{fetchError}</Alert> : null}

      {ticketsData.items.length > 0 ? (
        <>
          <div className="hidden md:block">
            <TicketTable tickets={ticketsData.items} />
          </div>
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {ticketsData.items.map((ticket) => (
              <TicketCard key={ticket.ticketId} ticket={ticket} />
            ))}
          </div>
        </>
      ) : !fetchError ? (
        <EmptyState
          title="هیچ تیکتی با مشخصات مورد نظر یافت نشد."
          description="فیلترها یا عبارت جستجوی خود را تغییر دهید."
          action={newTicketButton}
          className="border-border bg-surface border border-dashed"
        />
      ) : null}
    </div>
  );
}

interface TicketsPageProps {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
    status?: string;
    search?: string;
    userGroupType?: string;
  }>;
}

function NewTicketButton() {
  return (
    <Button asChild startIcon={<Plus className="size-4" />}>
      <Link href="/tickets/new">ثبت تیکت جدید</Link>
    </Button>
  );
}

function TicketsHeader({ actions }: { actions?: ReactNode }) {
  return (
    <KavehPageHeader
      variant="band"
      eyebrow="پشتیبانی"
      title="مدیریت تیکت‌ها"
      description="مشاهده، جستجو و پیگیری وضعیت تیکت‌های پشتیبانی"
      actions={actions}
      className="border-border border-b pb-6"
    />
  );
}

async function TicketsHeaderForUser() {
  const user = await getCurrentUser();
  return <TicketsHeader actions={user && isTicketIssuer(user) ? <NewTicketButton /> : null} />;
}

export default async function TicketsPage({ searchParams }: TicketsPageProps) {
  const sp = await searchParams;
  const key = `${sp.page || "1"}_${sp.status || ""}_${sp.search || ""}_${sp.userGroupType || ""}`;

  return (
    <div className="flex min-h-0 flex-1 flex-col justify-between overflow-y-auto">
      <main className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8">
        <LiveRefresh />
        {/* Header and status tabs stay mounted across filter changes; only the results reload. */}
        <Suspense fallback={<TicketsHeader />}>
          <TicketsHeaderForUser />
        </Suspense>
        <Suspense fallback={null}>
          <TicketStatusTabs currentStatus={sp.status || ""} />
        </Suspense>
        <Suspense key={key} fallback={<TicketsListSkeleton />}>
          <TicketsContent searchParams={searchParams} />
        </Suspense>
      </main>
      <AppFooter />
    </div>
  );
}
