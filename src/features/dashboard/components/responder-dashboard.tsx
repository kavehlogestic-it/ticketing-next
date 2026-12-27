"use client";

import { Badge, Button, KavehPageHeader } from "@darkalpha/nova-ui";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle,
  Clock,
  Layers,
  Search,
  ShieldCheck,
  Ticket,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { EmptyState } from "@/components/common/empty-state";
import { KpiStatCard, type KpiStatItem } from "@/features/dashboard/components/kpi-stat-card";
import { TicketCard } from "@/features/tickets/components/ticket-card";
import { TicketTable } from "@/features/tickets/components/ticket-table";
import { Link } from "@/i18n/navigation";
import type { PaginatedTickets, TicketSummary, User } from "@/types/ticket";

interface ResponderDashboardProps {
  user: User;
  ticketsData: PaginatedTickets;
  /** Every visible ticket, not just the ones listed here. */
  total: number;
  openCount?: number;
  underReviewCount?: number;
  inProgressCount?: number;
  closedCount?: number;
  attentionTickets?: TicketSummary[];
}

export function ResponderDashboard({
  user,
  ticketsData,
  total,
  openCount = 0,
  underReviewCount = 0,
  inProgressCount = 0,
  closedCount = 0,
  attentionTickets = [],
}: ResponderDashboardProps) {
  const t = useTranslations("dashboard");
  const tCommon = useTranslations("common");
  const recentTickets = ticketsData.items.slice(0, 8);

  const stats: KpiStatItem[] = [
    {
      title: t("totalTickets"),
      value: total,
      icon: Ticket,
      description: t("totalTicketsResponderDesc"),
      variant: "navy",
    },
    {
      title: t("pendingReview"),
      value: openCount,
      icon: Clock,
      description: t("pendingReviewDesc"),
    },
    {
      title: tCommon("status.underReview"),
      value: underReviewCount,
      icon: AlertTriangle,
      description: t("inProgressDesc"),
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
        eyebrow={
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="size-3.5" />
            {tCommon("roles.responder")}
          </span>
        }
        title={t("welcomeResponder", { name: user.fullName || user.username })}
        description={t("responderSubtitle")}
        actions={
          <>
            <Button asChild startIcon={<Search className="size-4" />}>
              <Link href="/tickets">{t("manageTickets")}</Link>
            </Button>
            <Button
              asChild
              variant="glass"
              endIcon={<ArrowLeft className="size-4 ltr:rotate-180" />}
            >
              <Link href="/groups">{t("userGroups")}</Link>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((item) => (
          <KpiStatCard key={item.title} item={item} />
        ))}
      </div>

      {attentionTickets.length > 0 ? (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="text-warning-text size-5" />
              <h2 className="text-foreground text-lg font-bold">{t("attentionRequired")}</h2>
            </div>
            <Badge variant="warning" dot pulse>
              {t("priorityTickets", { count: openCount + underReviewCount })}
            </Badge>
          </div>

          <div className="hidden md:block">
            <TicketTable tickets={attentionTickets.slice(0, 5)} />
          </div>
          <div className="grid grid-cols-1 gap-3 md:hidden">
            {attentionTickets.slice(0, 5).map((tItem) => (
              <TicketCard key={tItem.ticketId} ticket={tItem} />
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-foreground text-lg font-bold">{t("recentTicketsResponder")}</h2>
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
          />
        )}
      </section>
    </div>
  );
}
