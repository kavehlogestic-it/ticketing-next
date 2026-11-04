import { Badge, CopyButton, Rating, Tideband } from "@darkalpha/nova-ui";
import { Calendar, Clock, FolderTree, Hash, Star, Tag } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { ReactNode } from "react";

import { TicketStatusBadge } from "@/features/tickets/components/ticket-status-badge";
import type { TicketDetail } from "@/types/ticket";
import { formatDate } from "@/utils/date";

interface TicketMetaDetailsProps {
  ticket: TicketDetail;
}

function MetaRow({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1">
      <dt className="text-foreground-muted flex items-center gap-1.5 [&_svg]:size-3.5">
        {icon}
        <span>{label}</span>
      </dt>
      <dd className="text-foreground text-end font-medium">{children}</dd>
    </div>
  );
}

export function TicketMetaDetails({ ticket }: TicketMetaDetailsProps) {
  const locale = useLocale();
  const t = useTranslations("tickets.meta");
  const rate = ticket.ticketRate?.rate ?? 0;

  return (
    <section className="space-y-3.5">
      <Tideband size="sm">{t("details")}</Tideband>

      <dl className="space-y-3 text-xs">
        <MetaRow icon={<Tag />} label={t("status")}>
          <TicketStatusBadge status={ticket.ticketStatus} size="sm" />
        </MetaRow>

        {rate > 0 ? (
          <MetaRow icon={<Star />} label={t("userRating")}>
            <span className="flex items-center gap-1.5">
              <span className="text-warning-text font-mono font-bold">{rate} / 5</span>
              <Rating value={rate} readOnly size="sm" label={t("userRating")} />
            </span>
          </MetaRow>
        ) : null}

        <MetaRow icon={<FolderTree />} label={t("category")}>
          {ticket.ticketGroupTitle || "—"}
        </MetaRow>

        <MetaRow icon={<Hash />} label={t("userGroup")}>
          <Badge variant="secondary" size="sm">
            {ticket.userGroupTitle || "—"}
          </Badge>
        </MetaRow>

        <MetaRow icon={<Calendar />} label={t("created")}>
          <span className="text-2xs font-mono" suppressHydrationWarning>
            {formatDate(ticket.ticketDate, locale)}
          </span>
        </MetaRow>

        <MetaRow icon={<Clock />} label={t("lastReply")}>
          <span className="text-2xs font-mono" suppressHydrationWarning>
            {formatDate(ticket.lastReplyDateTime, locale)}
          </span>
        </MetaRow>
      </dl>

      {ticket.trackCode ? (
        <div className="border-border space-y-1 border-t pt-3">
          <span className="text-2xs text-foreground-muted block">{t("trackingCode")}</span>
          <div className="bg-surface-sunken flex items-center gap-2 rounded-md px-2 py-1">
            <span className="text-2xs text-foreground flex-1 font-mono break-all">
              {ticket.trackCode}
            </span>
            <CopyButton value={ticket.trackCode} aria-label={t("trackingCode")} />
          </div>
        </div>
      ) : null}
    </section>
  );
}
