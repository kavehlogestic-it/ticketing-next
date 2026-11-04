"use client";

import { Badge, KavehCard } from "@darkalpha/nova-ui";
import { MessageSquareQuote } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { AttachmentPreview } from "@/features/tickets/components/chat/attachment-preview";
import type { TicketDetail } from "@/types/ticket";
import { formatDate } from "@/utils/date";

interface ChatOriginalTicketProps {
  ticket: TicketDetail;
}

/** The opening request, pinned at the top of the conversation with the Kaveh Horizon. */
export function ChatOriginalTicket({ ticket }: ChatOriginalTicketProps) {
  const locale = useLocale();
  const t = useTranslations("tickets.chat");
  const tMeta = useTranslations("tickets.meta");

  return (
    <KavehCard
      variant="horizon"
      className="mb-6 shadow-xs"
      eyebrow={
        <span className="inline-flex items-center gap-1.5">
          <MessageSquareQuote className="size-3.5" />
          {t("initialRequest")}
        </span>
      }
      title={<span className="text-md">{ticket.accountFullName || tMeta("issuer")}</span>}
      description={
        <span className="text-foreground-muted text-xs" suppressHydrationWarning>
          {formatDate(ticket.ticketDate, locale)}
        </span>
      }
      headerEnd={
        ticket.userGroupTitle ? (
          <Badge variant="secondary" size="sm">
            {ticket.userGroupTitle}
          </Badge>
        ) : null
      }
    >
      <div className="space-y-3 px-5 pt-3 pb-5">
        <p className="text-foreground text-sm leading-relaxed whitespace-pre-wrap">
          {ticket.ticketDescription}
        </p>

        {ticket.ticketAttachment ? (
          <div className="border-border border-t pt-3">
            <AttachmentPreview fileName={ticket.ticketAttachment} />
          </div>
        ) : null}
      </div>
    </KavehCard>
  );
}
