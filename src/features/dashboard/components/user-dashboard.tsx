"use client";

import { Button, KavehPageHeader } from "@darkalpha/nova-ui";
import { ArrowLeft, CheckCircle, Clock, Layers, Plus, Tag, Ticket } from "lucide-react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/common/empty-state";
import { KpiStatCard, type KpiStatItem } from "@/features/dashboard/components/kpi-stat-card";
import { TicketCard } from "@/features/tickets/components/ticket-card";
import { TicketTable } from "@/features/tickets/components/ticket-table";
import { Link } from "@/i18n/navigation";
import type { PaginatedTickets, User } from "@/types/ticket";

interface UserDashboardProps {
  user: User;
  ticketsData: PaginatedTickets;
  /** Every visible ticket, not just the ones listed here. */
  total: number;
  openCount?: number;
  inProgressCount?: number;
  closedCount?: number;
}

export function UserDashboard({
  user,
  ticketsData,
  total,
  openCount = 0,
  inProgressCount = 0,
  closedCount = 0,
}: UserDashboardProps) {
  const t = useTranslations("dashboard");
  const tCommon = useTranslations("common");
  const recentTickets = ticketsData.items.slice(0, 5);

  const stats: KpiStatItem[] = [
    {
      title: t("totalTickets"),
      value: total,
      icon: Ticket,
      description: t("totalTicketsUserDesc"),
      variant: "navy",
    },
    {
      title: t("pendingReview"),
      value: openCount,
      icon: Clock,
      description: t("pendingReviewDesc"),
    },
    {
      title: t("inProgress"),
      value: inProgressCount,
      icon: Layers,
      description: t("inProgressDesc"),
    },
    { title: t("closed"), value: closedCount, icon: CheckCircle, description: t("closedDesc") },
  ];

  return (
    <div className="space-y-8">
      <KavehPageHeader
        variant="navy"
        eyebrow={tCommon("roles.user")}
        title={t("welcomeUser", { name: user.fullName || user.username })}
        description={
          <span className="flex flex-wrap items-center gap-3">
            <span className="flex items-center gap-1.5">
              <Tag className="size-3.5" />
              {t("userGroupId")} <strong className="font-mono">{user.userGroupId}</strong>
            </span>
            <span aria-hidden>•</span>
            <span>
              {t("username")} <strong className="font-mono">{user.username}</strong>
            </span>
          </span>
        }
        actions={
          <>
            <Button asChild startIcon={<Plus className="size-4" />}>
              <Link href="/tickets/new">{t("newTicket")}</Link>
            </Button>
            <Button
              asChild
              variant="glass"
              endIcon={<ArrowLeft className="size-4 ltr:rotate-180" />}
            >
              <Link href="/tickets">{t("viewAllTickets")}</Link>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((item) => (
          <KpiStatCard key={item.title} item={item} />
        ))}
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-foreground text-lg font-bold">{t("recentTicketsUser")}</h2>
          <Button
            asChild
            variant="link"
            size="sm"
            endIcon={<ArrowLeft className="size-3.5 ltr:rotate-180" />}
          >
            <Link href="/tickets">{t("seeAll")}</Link>
          </Button>
        </div>

        {recentTickets.length > 0 ? (
          <>
            <div className="hidden md:block">
              <TicketTable tickets={recentTickets} />
            </div>
            <div className="grid grid-cols-1 gap-3 md:hidden">
              {recentTickets.map((tItem) => (
                <TicketCard key={tItem.ticketId} ticket={tItem} />
              ))}
            </div>
          </>
        ) : (
          <EmptyState
            title={t("noTickets")}
            className="border-border bg-surface border border-dashed"
            action={
              <Button asChild size="sm" startIcon={<Plus className="size-4" />}>
                <Link href="/tickets/new">{t("createFirstTicket")}</Link>
              </Button>
            }
          />
        )}
      </section>
    </div>
  );
}
