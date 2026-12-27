"use client";

import { Badge, Button, StatusIndicator } from "@darkalpha/nova-ui";
import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { useNotificationStore } from "@/features/notifications/stores/notification-store";
import { ChatComposer } from "@/features/tickets/components/chat/chat-composer";
import { ChatScrollArea } from "@/features/tickets/components/chat/chat-scroll-area";
import { type HubStatus, subscribeToTicket } from "@/lib/realtime/ticket-hub";
import type { TicketDetail, TicketReply } from "@/types/ticket";

interface TicketChatThreadProps {
  ticket: TicketDetail;
  currentUserAccountId: number;
  currentUserFullName?: string;
  currentUserRoleId?: number;
  canReply: boolean;
}

// Window used to match a confirmed reply back to the optimistic bubble it echoes.
const OPTIMISTIC_MATCH_WINDOW_MS = 120_000;
// Safety-net cleanup for optimistic replies that never get confirmed
// (e.g. success fired but SignalR/revalidation never delivered the echo).
const OPTIMISTIC_STALE_MS = 2 * 60_000;

/** True if `base` (a confirmed reply) looks like the server-side echo of `optimistic`. */
function isMatchingReply(base: TicketReply, optimistic: TicketReply): boolean {
  if (base.replyId === optimistic.replyId) return true;
  if (base.accountId !== optimistic.accountId) return false;

  // Aggressively normalize text to avoid newline/whitespace mismatches
  const normBase = (base.text ?? "").trim().replace(/\s+/g, "");
  const normOpt = (optimistic.text ?? "").trim().replace(/\s+/g, "");
  if (normBase !== normOpt) return false;

  // Only a recently sent reply can still be waiting for its echo.
  const optTime = new Date(optimistic.replyDate).getTime();
  if (!Number.isNaN(optTime) && Date.now() - optTime < OPTIMISTIC_MATCH_WINDOW_MS) {
    return true;
  }

  return false;
}

export function TicketChatThread({
  ticket,
  currentUserAccountId,
  currentUserFullName = "شما",
  currentUserRoleId = 2, // TODO: replace with a named role constant/enum from the app
  canReply,
}: TicketChatThreadProps) {
  const [optimisticReplies, setOptimisticReplies] = useState<TicketReply[]>([]);
  const [liveReplies, setLiveReplies] = useState<TicketReply[]>([]);
  const [status, setStatus] = useState<HubStatus>("connecting");

  // Negative, ever-decreasing counter so optimistic IDs can never collide
  // with real (positive) server-issued reply IDs — unlike Date.now(), which could.
  const optimisticIdRef = useRef(0);

  const setActiveTicketId = useNotificationStore((s) => s.setActiveTicketId);
  const preferences = useNotificationStore((s) => s.preferences);
  const updatePreferences = useNotificationStore((s) => s.updatePreferences);
  const serverReplies = ticket.replies || [];

  // Reset live state when switching tickets
  useEffect(() => {
    setLiveReplies([]);
    setOptimisticReplies([]);
  }, [ticket.ticketId]);

  // Mark this ticket as actively viewed so the notification store
  // suppresses duplicate visual popover alerts while still playing sound
  useEffect(() => {
    setActiveTicketId(Number(ticket.ticketId));
    return () => {
      setActiveTicketId(null);
    };
  }, [ticket.ticketId, setActiveTicketId]);

  // Live replies; notifications about them arrive separately, through NotificationProvider
  useEffect(
    () =>
      subscribeToTicket(
        ticket.ticketId,
        (incoming) =>
          setLiveReplies((prev) => {
            const byId = new Map([...prev, ...incoming].map((reply) => [reply.replyId, reply]));
            return Array.from(byId.values());
          }),
        setStatus,
      ),
    [ticket.ticketId],
  );

  const handleOptimisticSend = (text: string, attachmentName?: string | null) => {
    optimisticIdRef.current -= 1;
    const id = optimisticIdRef.current;
    const optimisticReply: TicketReply = {
      replyId: id,
      text,
      accountId: currentUserAccountId,
      accountFullName: currentUserFullName,
      roleId: currentUserRoleId,
      ticketReplyAttachment: attachmentName ?? null,
      replyDate: new Date().toISOString(),
    };

    setOptimisticReplies((prev) => [...prev, optimisticReply]);
    return id;
  };

  // When the POST resolves, we update the optimistic reply's ID to match the real one.
  // This guarantees `isMatchingReply` will instantly filter it out once the real
  // message is added to `baseReplies` (via SignalR or revalidate), without causing
  // the message to flicker/disappear prematurely.
  const handleSendSuccess = (id: number, serverReplyId?: number) => {
    if (serverReplyId) {
      setOptimisticReplies((prev) =>
        prev.map((r) => (r.replyId === id ? { ...r, replyId: serverReplyId } : r)),
      );
    }
  };

  const handleSendError = (id: number) => {
    // The send genuinely failed — nothing confirmed will ever arrive for it,
    // so it's correct to remove it immediately.
    setOptimisticReplies((prev) => prev.filter((r) => r.replyId !== id));
  };

  // Server + live replies, deduped by replyId.
  const baseReplies = useMemo(() => {
    const merged = [...serverReplies];
    for (const live of liveReplies) {
      if (!merged.some((sr) => sr.replyId === live.replyId)) {
        merged.push(live);
      }
    }
    return merged;
  }, [serverReplies, liveReplies]);

  // Once a confirmed reply matching an optimistic one shows up, drop the
  // optimistic entry from state. Also garbage-collect anything stale in case
  // a match never arrives, so the list can't grow unbounded.
  useEffect(() => {
    setOptimisticReplies((prev) => {
      const now = Date.now();
      const next = prev.filter((opt) => {
        const confirmed = baseReplies.some((br) => isMatchingReply(br, opt));
        if (confirmed) return false;
        const age = now - new Date(opt.replyDate).getTime();
        if (!Number.isNaN(age) && age > OPTIMISTIC_STALE_MS) return false;
        return true;
      });
      return next.length === prev.length ? prev : next;
    });
  }, [baseReplies]);

  const pendingOptimistic = useMemo(
    () => optimisticReplies.filter((opt) => !baseReplies.some((br) => isMatchingReply(br, opt))),
    [optimisticReplies, baseReplies],
  );

  const combinedReplies = useMemo(
    () => [...baseReplies, ...pendingOptimistic],
    [baseReplies, pendingOptimistic],
  );

  return (
    <section className="bg-background flex min-h-0 min-w-0 flex-1 flex-col">
      {/* Real-time Status Sub-header */}
      <div className="border-border bg-surface/95 flex shrink-0 items-center justify-between border-b px-4 py-1.5">
        <StatusIndicator
          status={
            status === "connected"
              ? "online"
              : status === "connecting" || status === "reconnecting"
                ? "away"
                : "offline"
          }
          pulse={status !== "disconnected"}
          label={
            status === "connected"
              ? "ارتباط زنده فعال"
              : status === "connecting"
                ? "در حال اتصال به سرور گفتگو..."
                : status === "reconnecting"
                  ? "در حال اتصال مجدد..."
                  : "ارتباط زنده قطع است"
          }
          className="text-2xs"
        />

        <div className="flex items-center gap-2">
          {/* Sound Mute / Unmute Quick Toggle */}
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => updatePreferences({ soundEnabled: !preferences.soundEnabled })}
            title={
              preferences.soundEnabled
                ? "صدای پیام‌ها فعال است (کلیک برای قطع صدا)"
                : "صدای پیام‌ها قطع است (کلیک برای فعالسازی)"
            }
            aria-label={preferences.soundEnabled ? "قطع صدای اعلان‌ها" : "فعال‌سازی صدای اعلان‌ها"}
            aria-pressed={preferences.soundEnabled}
            startIcon={
              preferences.soundEnabled ? (
                <Volume2 className="text-primary-text size-3.5" />
              ) : (
                <VolumeX className="size-3.5" />
              )
            }
          >
            <span className="hidden sm:inline">
              {preferences.soundEnabled ? "صدا فعال" : "بی‌صدا"}
            </span>
          </Button>

          <Badge variant="outline" size="sm" className="font-mono">
            اتاق #{ticket.ticketId}
          </Badge>
        </div>
      </div>

      {/* Scrollable message timeline powered purely by SignalR */}
      <ChatScrollArea
        ticket={ticket}
        replies={combinedReplies}
        currentUserAccountId={currentUserAccountId}
      />

      {/* Fixed bottom reply composer */}
      <ChatComposer
        ticketId={ticket.ticketId}
        disabled={!canReply}
        onOptimisticSend={handleOptimisticSend}
        onSendSuccess={handleSendSuccess}
        onSendError={handleSendError}
      />
    </section>
  );
}
