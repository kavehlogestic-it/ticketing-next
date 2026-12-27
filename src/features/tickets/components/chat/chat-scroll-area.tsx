"use client";

import { HorizonDivider, MessageList, type MessageListApi } from "@darkalpha/nova-ui";
import { useTranslations } from "next-intl";
import { useEffect, useRef } from "react";

import { ChatMessage } from "@/features/tickets/components/chat/chat-message";
import { ChatOriginalTicket } from "@/features/tickets/components/chat/chat-original-ticket";
import type { TicketDetail, TicketReply } from "@/types/ticket";

interface ChatScrollAreaProps {
  ticket: TicketDetail;
  replies?: TicketReply[];
  currentUserAccountId?: number;
}

/**
 * The conversation log. Nova UI's MessageList keeps it pinned to the newest
 * reply while you're at the bottom and offers "jump to latest" when you've
 * scrolled up to read history.
 */
export function ChatScrollArea({ ticket, replies, currentUserAccountId }: ChatScrollAreaProps) {
  const t = useTranslations("tickets.chat");
  const apiRef = useRef<MessageListApi>(null);

  const activeReplies = replies ?? ticket.replies ?? [];

  // Open the ticket at its latest reply.
  useEffect(() => {
    const timer = setTimeout(() => apiRef.current?.scrollToBottom("auto"), 50);
    return () => clearTimeout(timer);
  }, [ticket.ticketId]);

  return (
    <MessageList
      apiRef={apiRef}
      aria-label={`گفتگوی تیکت #${ticket.ticketId}`}
      jumpLabel={t("scrollToBottom")}
      className="chat-scroll-container min-h-0 flex-1 px-4 py-6 sm:px-6"
    >
      <HorizonDivider variant="fade" align="center" className="my-2">
        <span className="text-2xs text-foreground-muted px-3 font-mono tracking-wider uppercase">
          {t("conversationThread")}
        </span>
      </HorizonDivider>

      <ChatOriginalTicket ticket={ticket} />

      {activeReplies.map((reply) => (
        <ChatMessage
          key={reply.replyId}
          reply={reply}
          currentUserAccountId={currentUserAccountId}
        />
      ))}
    </MessageList>
  );
}
