"use client";

import { useEffect } from "react";

import { useRouter } from "@/i18n/navigation";
import { watchTickets } from "@/lib/realtime/watch-tickets";

/**
 * Reloads the data of the page it is on when tickets change, or only when the given ticket does.
 * Filters and typed text stay as they are.
 */
export function LiveRefresh({ ticketId }: { ticketId?: number }) {
  const router = useRouter();
  useEffect(() => watchTickets(() => router.refresh(), ticketId), [router, ticketId]);
  return null;
}
