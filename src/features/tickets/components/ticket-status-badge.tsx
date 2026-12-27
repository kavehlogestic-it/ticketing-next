"use client";

import { Badge, type BadgeProps } from "@darkalpha/nova-ui";
import { useTranslations } from "next-intl";

import { getStatusMeta } from "@/lib/constants/ticket-status";

interface TicketStatusBadgeProps {
  status: string | null | undefined;
  className?: string;
  showDot?: boolean;
  size?: BadgeProps["size"];
}

const statusKeyMap: Record<string, string> = {
  open: "status.pending",
  under_review: "status.underReview",
  in_progress: "status.inProgress",
  read: "status.read",
  closed: "status.closed",
};

export function TicketStatusBadge({
  status,
  className,
  showDot = true,
  size,
}: TicketStatusBadgeProps) {
  const t = useTranslations("common");
  const meta = getStatusMeta(status);

  const translationKey = statusKeyMap[meta.key];
  const label = translationKey ? t(translationKey as Parameters<typeof t>[0]) : meta.labelFa;

  return (
    <Badge
      variant={meta.tone}
      size={size}
      dot={showDot}
      pulse={showDot && meta.live}
      className={className}
    >
      {label}
    </Badge>
  );
}
