"use client";

import { Badge, KavehCard } from "@darkalpha/nova-ui";
import { Calendar, Hash, MessageSquare, Paperclip, User as UserIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { TicketRateBadge } from "@/features/tickets/components/ticket-rate-badge";
import { TicketStatusBadge } from "@/features/tickets/components/ticket-status-badge";
import { Link } from "@/i18n/navigation";
import type { TicketSummary } from "@/types/ticket";
import { formatDate } from "@/utils/date";

interface TicketCardProps {
  ticket: TicketSummary;
}

export function TicketCard({ ticket }: TicketCardProps) {
  const locale = useLocale();
  const t = useTranslations("tickets.chat");

  return (
    <KavehCard variant="elevated" className="nv-press">
      <div className="p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" size="sm" className="font-mono">
              #{ticket.ticketId}
            </Badge>
            <TicketStatusBadge status={ticket.ticketStatus} size="sm" />
            <TicketRateBadge rate={ticket.ticketRate?.rate} />
          </div>

          {ticket.ticketGroupTitle ? (
            <Badge variant="secondary" size="sm">
              {ticket.ticketGroupTitle}
            </Badge>
          ) : null}
        </div>

        <Link
          href={`/tickets/${ticket.ticketId}`}
          className="group mt-3 block after:absolute after:inset-0 after:content-['']"
        >
          <h3 className="text-foreground group-hover:text-primary-text line-clamp-2 font-semibold transition-colors">
            {ticket.ticketSubject}
          </h3>
        </Link>

        <div className="border-border text-foreground-muted mt-4 grid grid-cols-2 gap-2 border-t pt-3 text-xs">
          <div className="flex items-center gap-1.5 truncate">
            <UserIcon className="size-3.5 shrink-0" />
            <span className="truncate">{ticket.accountFullName || "—"}</span>
          </div>

          <div className="flex items-center justify-end gap-1.5">
            <MessageSquare className="size-3.5 shrink-0" />
            <span>{t("repliesCount", { count: ticket.replyCount ?? 0 })}</span>
          </div>

          <div className="flex items-center gap-1.5 truncate">
            <Calendar className="size-3.5 shrink-0" />
            <span suppressHydrationWarning>{formatDate(ticket.ticketDate, locale)}</span>
          </div>

          {ticket.ticketAttachment ? (
            <div className="text-primary-text flex items-center justify-end gap-1.5">
              <Paperclip className="size-3.5" />
              <span>{t("attachment")}</span>
            </div>
          ) : ticket.userGroupTitle ? (
            <div className="flex items-center justify-end gap-1 truncate">
              <Hash className="size-3 shrink-0" />
              <span className="truncate">{ticket.userGroupTitle}</span>
            </div>
          ) : null}
        </div>
      </div>
    </KavehCard>
  );
}
