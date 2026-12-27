"use client";

import { Button, IconButton, KavehAppIcon } from "@darkalpha/nova-ui";
import { ArrowRight, X } from "lucide-react";
import { useEffect } from "react";

import { useNotificationStore } from "@/features/notifications/stores/notification-store";
import { Link } from "@/i18n/navigation";

/** The live-reply popover: a navy card with the Kaveh edge, top end of the screen. */
export function NotificationToastAlert() {
  const activeToast = useNotificationStore((s) => s.activeToast);
  const dismissToast = useNotificationStore((s) => s.dismissToast);
  const markAsRead = useNotificationStore((s) => s.markAsRead);

  // Auto-dismiss after 6 seconds
  useEffect(() => {
    if (!activeToast) return;
    const timer = setTimeout(() => {
      dismissToast();
    }, 6000);
    return () => clearTimeout(timer);
  }, [activeToast, dismissToast]);

  if (!activeToast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="animate-nv-slide-down pointer-events-auto fixed end-5 top-20 z-50 w-full max-w-sm"
    >
      <div className="border-border bg-surface-raised text-foreground relative flex flex-col gap-2.5 overflow-hidden rounded-lg border p-4 shadow-xl">
        <span aria-hidden className="bg-primary absolute inset-x-0 top-0 h-[3px]" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <KavehAppIcon size={36} variant="navy" label="" />
            <div className="min-w-0">
              <h4 className="text-foreground truncate text-xs font-bold">{activeToast.title}</h4>
              {activeToast.actorName ? (
                <span className="text-2xs text-foreground-muted block">
                  ارسال شده توسط {activeToast.actorName}
                </span>
              ) : null}
            </div>
          </div>

          <IconButton variant="ghost" size="xs" onClick={dismissToast} aria-label="بستن">
            <X className="size-4" />
          </IconButton>
        </div>

        <p className="text-foreground-secondary line-clamp-2 ps-1 text-xs leading-relaxed">
          {activeToast.message}
        </p>

        {activeToast.ticketId ? (
          <div className="border-border flex items-center justify-between border-t pt-2">
            <span className="text-2xs text-foreground-muted font-mono">
              تیکت #{activeToast.ticketId}
            </span>
            <Button
              asChild
              size="xs"
              endIcon={<ArrowRight className="size-3 rtl:rotate-180" />}
              onClick={() => {
                markAsRead(activeToast.id);
                dismissToast();
              }}
            >
              <Link href={`/tickets/${activeToast.ticketId}`}>مشاهده تیکت</Link>
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  );
}
