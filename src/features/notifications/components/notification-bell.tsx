"use client";

import {
  Button,
  Label,
  NotificationCenter,
  type NotificationItem,
  Switch,
} from "@darkalpha/nova-ui";
import { BellRing, MessageSquare, Play, Trash2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  getBrowserNotificationPermission,
  requestNotificationPermission,
} from "@/features/notifications/services/browser-notification";
import { soundSynthesizer } from "@/features/notifications/services/sound-synthesizer";
import { useNotificationStore } from "@/features/notifications/stores/notification-store";
import { Link } from "@/i18n/navigation";

/**
 * The header bell, on Nova UI's NotificationCenter: unread count, day-grouped
 * list, All/Unread filters and mark-all-read. Sound and desktop-alert settings
 * sit in the panel footer.
 */
export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");

  const notifications = useNotificationStore((s) => s.notifications);
  const preferences = useNotificationStore((s) => s.preferences);
  const addNotification = useNotificationStore((s) => s.addNotification);
  const markAsRead = useNotificationStore((s) => s.markAsRead);
  const markAllAsRead = useNotificationStore((s) => s.markAllAsRead);
  const clearAll = useNotificationStore((s) => s.clearAll);
  const updatePreferences = useNotificationStore((s) => s.updatePreferences);
  const loadFromStorage = useNotificationStore((s) => s.loadFromStorage);

  useEffect(() => {
    loadFromStorage();
    setPermission(getBrowserNotificationPermission());
  }, [loadFromStorage]);

  const handleRequestPermission = async () => {
    const res = await requestNotificationPermission();
    setPermission(res);
  };

  const handleTriggerTest = () => {
    soundSynthesizer.unlock();
    addNotification({
      type: "ticket.reply.created",
      title: "تست اعلان سیستم تیکتینگ",
      message: "این یک پیام آزمایشی برای بررسی پخش صوت، اعلان دسکتاپ و عنوان برگه است.",
      actorName: "سیستم پشتیبانی",
    });
  };

  const items = useMemo<NotificationItem[]>(
    () =>
      notifications.map((notif) => ({
        id: notif.id,
        title: notif.title,
        description: notif.message,
        time: new Date(notif.createdAt),
        read: notif.isRead,
        tone: notif.type === "ticket.closed" ? "success" : "info",
        icon: <MessageSquare className="size-4" />,
        action: notif.ticketId ? (
          <Link
            href={`/tickets/${notif.ticketId}`}
            onClick={() => {
              markAsRead(notif.id);
              setOpen(false);
            }}
            className="nv-underline text-primary-text text-xs font-medium"
          >
            مشاهده تیکت #{notif.ticketId} ←
          </Link>
        ) : undefined,
      })),
    [notifications, markAsRead],
  );

  return (
    <NotificationCenter
      open={open}
      onOpenChange={setOpen}
      items={items}
      locale="fa-IR"
      onMarkRead={(id, read) => {
        if (read) markAsRead(id);
      }}
      onMarkAllRead={markAllAsRead}
      onItemClick={(item) => markAsRead(item.id)}
      labels={{
        title: "اعلان‌ها",
        trigger: (unread) => (unread > 0 ? `اعلان‌ها، ${unread} خوانده‌نشده` : "اعلان‌ها"),
        markAllRead: "خواندن همه",
        all: "همه",
        unread: "خوانده‌نشده",
        filters: "فیلتر اعلان‌ها",
        empty: "اعلانی وجود ندارد",
        emptyDescription: "پیام‌ها و رویدادهای زنده تیکت‌ها اینجا نمایش داده می‌شوند.",
        markRead: "علامت خوانده‌شده",
        markUnread: "علامت خوانده‌نشده",
        dismiss: "حذف",
        today: "امروز",
        yesterday: "دیروز",
        arrived: (n) => `${n} اعلان جدید`,
      }}
      footer={
        <div className="space-y-3 text-xs">
          {permission !== "granted" && permission !== "unsupported" ? (
            <div className="bg-primary-subtle flex items-center justify-between gap-3 rounded-md p-2.5">
              <span className="text-primary-on-subtle flex items-center gap-2">
                <BellRing className="size-4 shrink-0" />
                برای دریافت پیام‌های فوری خارج از برگه، اعلان‌های دسکتاپ را فعال کنید
              </span>
              <Button size="xs" className="shrink-0" onClick={handleRequestPermission}>
                فعالسازی
              </Button>
            </div>
          ) : null}

          <div className="flex items-center justify-between">
            <Label htmlFor="notif-sound">پخش صدای زنگ اعلان</Label>
            <Switch
              id="notif-sound"
              size="sm"
              checked={preferences.soundEnabled}
              onCheckedChange={(checked) => updatePreferences({ soundEnabled: checked })}
            />
          </div>

          <div className="border-border flex flex-wrap items-center justify-between gap-2 border-t pt-2">
            <Button
              size="xs"
              variant="outline"
              onClick={handleTriggerTest}
              startIcon={<Play className="size-3" />}
            >
              تست اعلان
            </Button>
            {notifications.length > 0 ? (
              <Button
                size="xs"
                variant="ghost"
                className="text-danger-text"
                onClick={clearAll}
                startIcon={<Trash2 className="size-3" />}
              >
                پاک کردن همه
              </Button>
            ) : null}
          </div>
        </div>
      }
    />
  );
}
