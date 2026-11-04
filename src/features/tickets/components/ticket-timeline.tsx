"use client";

import { Badge } from "@darkalpha/nova-ui";
import { FileText, Headphones, Paperclip, User as UserIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import type { TicketDetail, TicketReply } from "@/types/ticket";
import { formatDate } from "@/utils/date";

interface TicketTimelineProps {
  ticket: TicketDetail;
}

export function TicketTimeline({ ticket }: TicketTimelineProps) {
  const locale = useLocale();
  const t = useTranslations("tickets.chat");
  const tMeta = useTranslations("tickets.meta");
  const tCommon = useTranslations("common");

  return (
    <div className="space-y-6">
      {/* Initial Ticket Description Message */}
      <div className="border-border bg-surface rounded-lg border p-5 shadow-xs sm:p-6">
        <div className="border-border flex flex-wrap items-center justify-between gap-2 border-b pb-3">
          <div className="flex items-center gap-2.5">
            <div className="bg-primary-subtle text-primary-text flex h-9 w-9 items-center justify-center rounded-full">
              <UserIcon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-foreground text-sm font-semibold">
                  {ticket.accountFullName || tMeta("issuer")}
                </span>
                <Badge variant="outline" size="sm">
                  {tMeta("issuer")}
                </Badge>
              </div>
              <span className="text-foreground-muted text-xs" suppressHydrationWarning>
                {formatDate(ticket.ticketDate, locale)}
              </span>
            </div>
          </div>

          {ticket.userGroupTitle ? (
            <Badge variant="secondary" size="sm">
              {ticket.userGroupTitle}
            </Badge>
          ) : null}
        </div>

        {/* Description Body */}
        <div className="text-foreground mt-4 text-sm leading-relaxed whitespace-pre-wrap">
          {ticket.ticketDescription}
        </div>

        {/* Attachment if present */}
        {ticket.ticketAttachment ? (
          <div className="border-border mt-4 border-t pt-3">
            <div className="border-border bg-surface-sunken text-foreground inline-flex items-center gap-2 rounded-lg border px-3 py-2 font-mono text-xs">
              <Paperclip className="text-primary-text h-4 w-4" />
              <span className="max-w-[240px] truncate">{ticket.ticketAttachment}</span>
              <FileText className="text-foreground-muted ms-1 h-3.5 w-3.5" />
            </div>
          </div>
        ) : null}
      </div>

      {/* Conversation replies */}
      {ticket.replies && ticket.replies.length > 0 ? (
        <div className="space-y-4">
          <h3 className="text-foreground-muted text-sm font-semibold tracking-wider uppercase">
            {t("repliesCount", { count: ticket.replies.length })}
          </h3>

          {ticket.replies.map((reply: TicketReply, idx: number) => {
            const isResponderReply = reply.roleId === 1;

            return (
              <div
                key={reply.replyId || idx}
                className={`rounded-lg border p-4 transition-all sm:p-5 ${
                  isResponderReply
                    ? "border-primary-border bg-primary-subtle ms-0 shadow-xs sm:ms-6"
                    : "border-border bg-surface me-0 shadow-xs sm:me-6"
                }`}
              >
                <div className="border-border flex flex-wrap items-center justify-between gap-2 border-b pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${
                        isResponderReply
                          ? "bg-primary text-primary-on-solid"
                          : "bg-surface-sunken text-foreground-muted"
                      }`}
                    >
                      {isResponderReply ? (
                        <Headphones className="h-4 w-4" />
                      ) : (
                        <UserIcon className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-foreground text-sm font-semibold">
                          {reply.accountFullName ||
                            (isResponderReply ? tCommon("roles.responder") : tCommon("roles.user"))}
                        </span>
                        <Badge variant={isResponderReply ? "primary" : "outline"} size="sm">
                          {isResponderReply ? tCommon("roles.responder") : tCommon("roles.user")}
                        </Badge>
                      </div>
                      <span className="text-foreground-muted text-xs" suppressHydrationWarning>
                        {formatDate(reply.replyDate, locale)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="text-foreground mt-3 text-sm leading-relaxed whitespace-pre-wrap">
                  {reply.text}
                </div>

                {reply.ticketReplyAttachment ? (
                  <div className="border-border mt-3 border-t pt-2.5">
                    <div className="border-border bg-background/90 inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 font-mono text-xs">
                      <Paperclip className="text-primary-text h-3.5 w-3.5" />
                      <span className="max-w-[200px] truncate">{reply.ticketReplyAttachment}</span>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="border-border text-foreground-muted rounded-lg border border-dashed p-8 text-center text-sm">
          {t("emptyConversation")}
        </div>
      )}
    </div>
  );
}
