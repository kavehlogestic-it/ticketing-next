"use client";

import { useEffect } from "react";

import { useRouter } from "@/i18n/navigation";
import { watchTickets } from "@/lib/realtime/watch-tickets";

/** Reloads the data of the page it is on when tickets change. Filters and typed text stay as they are. */
export function LiveRefresh() {
  const router = useRouter();
  useEffect(() => watchTickets(() => router.refresh()), [router]);
  return null;
}
