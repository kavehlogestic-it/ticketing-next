"use client";

import { Badge, KavehTable, type KavehTableColumn } from "@darkalpha/nova-ui";
import { MessageSquare, Paperclip } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { EmptyState } from "@/components/common/empty-state";
import { TicketRateBadge } from "@/features/tickets/components/ticket-rate-badge";
import { TicketStatusBadge } from "@/features/tickets/components/ticket-status-badge";
import { Link } from "@/i18n/navigation";
import type { TicketSummary } from "@/types/ticket";
import { formatDate } from "@/utils/date";

interface TicketTableProps {
  tickets: TicketSummary[];
}

const muted = <span className="text-foreground-muted text-xs">—</span>;

/** The tickets list in the Kaveh table style. Paging and filtering stay server side. */
export function TicketTable({ tickets }: TicketTableProps) {
  const locale = useLocale();
  const t = useTranslations("tickets.table");

  const columns: KavehTableColumn<TicketSummary>[] = [
    {
      key: "ticketId",
      header: t("ticketId"),
      width: "6rem",
      render: (ticket) => (
        <span className="text-foreground-muted font-mono text-xs">#{ticket.ticketId}</span>
      ),
    },
    {
      key: "ticketSubject",
      header: t("subject"),
      render: (ticket) => (
        <Link
          href={`/tickets/${ticket.ticketId}`}
          className="nv-underline text-foreground hover:text-primary-text flex max-w-[280px] items-center gap-1.5 font-medium transition-colors"
        >
          <span className="line-clamp-1">{ticket.ticketSubject}</span>
          {ticket.ticketAttachment ? (
            <Paperclip className="text-foreground-muted size-3.5 shrink-0" aria-label="پیوست" />
          ) : null}
        </Link>
      ),
    },
    {
      key: "ticketStatus",
      header: t("status"),
      render: (ticket) => (
        <div className="flex items-center gap-1.5 whitespace-nowrap">
          <TicketStatusBadge status={ticket.ticketStatus} size="sm" />
          <TicketRateBadge rate={ticket.ticketRate?.rate} />
        </div>
      ),
    },
    {
      key: "ticketGroupTitle",
      header: t("category"),
      render: (ticket) =>
        ticket.ticketGroupTitle ? (
          <Badge variant="secondary" size="sm" className="whitespace-nowrap">
            {ticket.ticketGroupTitle}
          </Badge>
        ) : (
          muted
        ),
    },
    {
      key: "accountFullName",
      header: t("issuer"),
      render: (ticket) => (
        <span className="text-xs whitespace-nowrap">{ticket.accountFullName || "—"}</span>
      ),
    },
    {
      key: "userGroupTitle",
      header: t("userGroup"),
      render: (ticket) => (
        <span className="text-foreground-secondary text-xs whitespace-nowrap">
          {ticket.userGroupTitle || "—"}
        </span>
      ),
    },
    {
      key: "ticketDate",
      header: t("lastUpdate"),
      render: (ticket) => (
        <span
          className="text-foreground-muted font-mono text-xs whitespace-nowrap"
          suppressHydrationWarning
        >
          {formatDate(ticket.ticketDate, locale)}
        </span>
      ),
    },
    {
      key: "replyCount",
      header: t("replies"),
      align: "center",
      render: (ticket) => (
        <span className="text-foreground-muted inline-flex items-center gap-1 text-xs">
          <MessageSquare className="size-3.5" />
          {ticket.replyCount ?? 0}
        </span>
      ),
    },
  ];

  return (
    <KavehTable
      variant="band"
      density="comfortable"
      columns={columns}
      rows={tickets}
      rowKey={(ticket) => String(ticket.ticketId)}
      count={null}
      empty={<EmptyState title="تیکتی برای نمایش وجود ندارد." />}
    />
  );
}
