"use client";

import { type ReactNode, useEffect } from "react";

import { NotificationToastAlert } from "@/features/notifications/components/notification-toast-alert";
import { soundSynthesizer } from "@/features/notifications/services/sound-synthesizer";
import { useNotificationStore } from "@/features/notifications/stores/notification-store";
import type { NotificationType } from "@/features/notifications/types/notification";
import { subscribeToTicketEvents } from "@/lib/realtime/ticket-hub";

interface NotificationProviderProps {
  children: ReactNode;
  accountId?: number;
}

const TITLES: Record<NotificationType, (ticketId: number) => string> = {
  "ticket.created": (id) => `تیکت جدید #${id}`,
  "ticket.reply.created": (id) => `پاسخ جدید در تیکت #${id}`,
  "ticket.status.changed": (id) => `وضعیت تیکت #${id} تغییر کرد`,
  "ticket.closed": (id) => `تیکت #${id} بسته شد`,
};

export function NotificationProvider({ children, accountId }: NotificationProviderProps) {
  const loadFromStorage = useNotificationStore((s) => s.loadFromStorage);
  const addNotification = useNotificationStore((s) => s.addNotification);

  useEffect(() => {
    if (!accountId) return;

    loadFromStorage(accountId);
    soundSynthesizer.unlock();
    return subscribeToTicketEvents((event) => {
      if (event.actorId === accountId) return;
      addNotification({ ...event, title: TITLES[event.type](event.ticketId) });
    });
  }, [accountId, loadFromStorage, addNotification]);

  return (
    <>
      {children}
      <NotificationToastAlert />
    </>
  );
}
