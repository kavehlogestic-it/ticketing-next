"use client";

import { subscribeToTicketEvents } from "@/lib/realtime/ticket-hub";

/** Several events often arrive together; they cause one refresh. */
export const REFRESH_DELAY_MS = 500;

/**
 * Calls `refresh` when a ticket the user may see changes, and when a lost connection is back,
 * since events sent in between never arrive. A hidden tab waits until it is shown again.
 */
export function watchTickets(refresh: () => void): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let missedWhileHidden = false;
  let connectionLost = false;

  const run = () => {
    timer = undefined;
    if (document.hidden) missedWhileHidden = true;
    else refresh();
  };
  const schedule = () => {
    timer ??= setTimeout(run, REFRESH_DELAY_MS);
  };
  const onVisibilityChange = () => {
    if (document.hidden || !missedWhileHidden) return;
    missedWhileHidden = false;
    refresh();
  };

  document.addEventListener("visibilitychange", onVisibilityChange);
  const unsubscribe = subscribeToTicketEvents(schedule, (status) => {
    if (status === "reconnecting" || status === "disconnected") {
      connectionLost = true;
    } else if (status === "connected" && connectionLost) {
      connectionLost = false;
      schedule();
    }
  });

  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    unsubscribe();
  };
}
