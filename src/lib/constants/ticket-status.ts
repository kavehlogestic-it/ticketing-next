import type { BadgeVariant } from "@darkalpha/nova-ui";

export type TicketStatusKey = "open" | "in_progress" | "under_review" | "read" | "closed" | "other";

export interface StatusMeta {
  key: TicketStatusKey;
  labelEn: string;
  labelFa: string;
  /** Nova UI Badge tone for this status. */
  tone: BadgeVariant;
  /** Pulse the badge dot: the ticket is waiting on someone. */
  live?: boolean;
}

export const KNOWN_STATUSES: Record<string, StatusMeta> = {
  "در انتظار بررسی": {
    key: "open",
    labelEn: "Pending Review",
    labelFa: "در انتظار بررسی",
    tone: "warning",
    live: true,
  },
  "در حال بررسی": {
    key: "under_review",
    labelEn: "Under Review",
    labelFa: "در حال بررسی",
    tone: "info",
    live: true,
  },
  "در حال انجام": {
    key: "in_progress",
    labelEn: "In Progress",
    labelFa: "در حال انجام",
    tone: "secondary",
  },
  "خوانده شده": {
    key: "read",
    labelEn: "Read",
    labelFa: "خوانده شده",
    tone: "accent",
  },
  "بسته شده": {
    key: "closed",
    labelEn: "Closed",
    labelFa: "بسته شده",
    tone: "success",
  },
};

export const DEFAULT_STATUS_META: StatusMeta = {
  key: "other",
  labelEn: "Active",
  labelFa: "نامشخص",
  tone: "neutral",
};

export function getStatusMeta(status: string | null | undefined): StatusMeta {
  if (!status) return DEFAULT_STATUS_META;
  const trimmed = status.trim();
  const directMatch = KNOWN_STATUSES[trimmed];
  if (directMatch) {
    return directMatch;
  }
  // Try case-insensitive English matches
  const lower = trimmed.toLowerCase();
  if (lower.includes("close") || lower.includes("بسته"))
    return KNOWN_STATUSES["بسته شده"] ?? DEFAULT_STATUS_META;
  if (lower.includes("progress") || lower.includes("انجام"))
    return KNOWN_STATUSES["در حال انجام"] ?? DEFAULT_STATUS_META;
  if (lower.includes("review") || lower.includes("بررسی"))
    return KNOWN_STATUSES["در حال بررسی"] ?? DEFAULT_STATUS_META;
  if (lower.includes("open") || lower.includes("انتظار"))
    return KNOWN_STATUSES["در انتظار بررسی"] ?? DEFAULT_STATUS_META;
  if (lower.includes("read") || lower.includes("خوانده"))
    return KNOWN_STATUSES["خوانده شده"] ?? DEFAULT_STATUS_META;

  return {
    ...DEFAULT_STATUS_META,
    labelFa: trimmed,
    labelEn: trimmed,
  };
}

export function isClosedStatus(status: string | null | undefined): boolean {
  if (!status) return false;
  const meta = getStatusMeta(status);
  return meta.key === "closed";
}

export const RESPONDER_STATUS_OPTIONS = [
  { value: "در انتظار بررسی", labelFa: "در انتظار بررسی", labelEn: "Pending Review" },
  { value: "در حال بررسی", labelFa: "در حال بررسی", labelEn: "Under Review" },
  { value: "در حال انجام", labelFa: "در حال انجام", labelEn: "In Progress" },
  { value: "خوانده شده", labelFa: "خوانده شده", labelEn: "Read" },
  { value: "بسته شده", labelFa: "بسته شده", labelEn: "Closed" },
];
