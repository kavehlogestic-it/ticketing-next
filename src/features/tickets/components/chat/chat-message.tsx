"use client";

import { Avatar, Badge, Message, MessageGroup } from "@darkalpha/nova-ui";
import { Headphones } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { AttachmentPreview } from "@/features/tickets/components/chat/attachment-preview";
import type { TicketReply } from "@/types/ticket";
import { formatDate } from "@/utils/date";

interface ChatMessageProps {
  reply: TicketReply;
  currentUserAccountId?: number;
}

/** One reply in the ticket conversation, as a Nova UI message group. */
export function ChatMessage({ reply, currentUserAccountId }: ChatMessageProps) {
  const locale = useLocale();
  const t = useTranslations("common");

  // Determine if the message was sent by the currently logged-in user
  const isSelf =
    currentUserAccountId !== undefined
      ? reply.accountId === currentUserAccountId
      : reply.roleId !== 1;
  const isResponder = reply.roleId === 1;
  // Optimistic replies carry negative ids until the server confirms them.
  const isPending = reply.replyId < 0;

  const roleLabel = isResponder ? t("roles.responder") : t("roles.user");
  const author = reply.accountFullName || roleLabel;

  return (
    <MessageGroup
      author={author}
      side={isSelf ? "end" : "start"}
      avatar={
        isResponder ? (
          <Avatar
            size="sm"
            name={author}
            fallback={<Headphones className="size-4" />}
            className="bg-secondary-solid text-secondary-on-solid"
          />
        ) : (
          <Avatar size="sm" name={author} />
        )
      }
      meta={
        <span className="inline-flex items-center gap-1.5">
          <Badge variant={isResponder ? "secondary" : "outline"} size="sm">
            {roleLabel}
          </Badge>
          <span className="text-2xs text-foreground-muted font-mono" suppressHydrationWarning>
            {formatDate(reply.replyDate, locale)}
          </span>
        </span>
      }
    >
      <Message
        status={isSelf ? (isPending ? "sending" : "sent") : undefined}
        statusLabel={isPending ? "در حال ارسال..." : undefined}
        className={
          isResponder && !isSelf
            ? "[&>div]:border-chat-support-border [&>div]:bg-chat-support"
            : undefined
        }
      >
        <span className="break-words">{reply.text}</span>
        {reply.ticketReplyAttachment ? (
          <span className="border-border mt-3 block border-t pt-2.5">
            <AttachmentPreview fileName={reply.ticketReplyAttachment} />
          </span>
        ) : null}
      </Message>
    </MessageGroup>
  );
}
