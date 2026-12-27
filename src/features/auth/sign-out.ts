"use client";

import { logoutAction } from "@/features/auth/actions/logout-action";
import { useNotificationStore } from "@/features/notifications/stores/notification-store";

/**
 * Ends the session and removes what it left in the browser. The full page load also drops
 * the router cache and the live connection, so the next person starts clean.
 */
export async function signOut() {
  await logoutAction();
  useNotificationStore.getState().clearAll();
  if ("caches" in window) {
    // Written by earlier service worker versions; it held signed-in pages.
    await caches.delete("ticketing-pwa-v1").catch(() => false);
  }
  window.location.replace("/");
}
