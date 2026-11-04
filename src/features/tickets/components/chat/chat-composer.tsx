"use client";

import { Alert, ChatComposer as NovaChatComposer } from "@darkalpha/nova-ui";
import { Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef, useState, useTransition } from "react";

import { replyTicketAction } from "@/features/tickets/actions/reply-ticket-action";
import { formatFileSize, MAX_ATTACHMENT_SIZE, MAX_ATTACHMENT_SIZE_MB } from "@/utils/attachment";

interface ChatComposerProps {
  ticketId: number;
  disabled?: boolean;
  onOptimisticSend?: (text: string, attachmentName?: string | null) => number | void;
  onSendSuccess?: (optimisticId: number, serverReplyId?: number) => void;
  onSendError?: (optimisticId: number) => void;
}

/**
 * The ticket reply box, on Nova UI's ChatComposer: grows with its text, Enter
 * sends and Shift+Enter adds a line, with a single optional attachment.
 * Replies are shown optimistically and rolled back if the server rejects them.
 */
export function ChatComposer({
  ticketId,
  disabled = false,
  onOptimisticSend,
  onSendSuccess,
  onSendError,
}: ChatComposerProps) {
  const t = useTranslations("tickets.chat");
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const isSendingRef = useRef(false);

  const handleSend = ({ text: rawText, files }: { text: string; files: File[] }) => {
    if (isSendingRef.current || isPending) return false;
    const trimmed = rawText.trim();
    if (!trimmed) return false;

    const fileToSend = files[0] ?? null;
    if (fileToSend && fileToSend.size > MAX_ATTACHMENT_SIZE) {
      const formattedSize = formatFileSize(fileToSend.size);
      setError(
        t("fileSizeErrorDetailed", { size: formattedSize }) ||
          `حجم فایل انتخابی (${formattedSize}) بیش از حد مجاز (${MAX_ATTACHMENT_SIZE_MB} مگابایت) است.`,
      );
      // Keep the draft so the user can swap the file.
      return false;
    }

    isSendingRef.current = true;
    setError(null);

    let optId: number | undefined;
    if (onOptimisticSend) {
      const result = onOptimisticSend(trimmed, fileToSend ? fileToSend.name : null);
      if (typeof result === "number") optId = result;
    }

    startTransition(async () => {
      const fail = (message: string) => {
        setError(message);
        // Restore what the user typed so a failed send doesn't lose their message.
        setText(trimmed);
        if (typeof optId === "number") onSendError?.(optId);
      };

      try {
        const formData = new FormData();
        formData.append("Text", trimmed);
        if (fileToSend && fileToSend.size > 0) {
          formData.append("attachment", fileToSend);
        }

        const res = await replyTicketAction(ticketId, { success: false }, formData);

        if (!res.success) {
          fail(res.error || t("sendError"));
        } else if (typeof optId === "number") {
          onSendSuccess?.(optId, res.replyId);
        }
      } catch (err: unknown) {
        console.error("Failed to send reply:", err);
        const isSizeErr =
          err instanceof Error &&
          (err.message.includes("413") ||
            err.message.toLowerCase().includes("limit") ||
            err.message.toLowerCase().includes("body"));
        fail(
          isSizeErr
            ? t("fileTooLarge", { maxSize: "5MB" }) || "حجم فایل نباید بیش از ۵ مگابایت باشد."
            : t("sendError") || "خطا در ارسال پیام. لطفاً دوباره تلاش کنید.",
        );
      } finally {
        isSendingRef.current = false;
      }
    });

    // Clear the box right away so the next message can be typed.
    return true;
  };

  if (disabled) {
    return (
      <div className="border-border bg-surface-sunken border-t p-4 text-center">
        <div className="text-foreground-muted inline-flex items-center gap-2 text-xs font-medium">
          <Lock className="size-3.5" />
          <span>{t("ticketClosedNotice")}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="border-border bg-surface z-10 space-y-2 border-t p-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] shadow-sm sm:p-4">
      {error ? (
        <Alert variant="danger" onDismiss={() => setError(null)} dismissLabel={t("removeFile")}>
          {error}
        </Alert>
      ) : null}

      <NovaChatComposer
        value={text}
        onValueChange={(value) => {
          setText(value);
          if (error) setError(null);
        }}
        onSend={handleSend}
        attachments
        disabled={isPending}
        placeholder={t("replyPlaceholder")}
        labels={{
          input: t("replyPlaceholder"),
          send: t("sendReply"),
          attach: `${t("attachFile")} (حداکثر ۵ مگابایت)`,
          removeFile: () => t("removeFile"),
        }}
      />
    </div>
  );
}
