"use client";

import { Alert, Button, Chip, Textarea } from "@darkalpha/nova-ui";
import { Paperclip, Send } from "lucide-react";
import { useTranslations } from "next-intl";
import {
  type ChangeEvent,
  type FormEvent,
  useActionState,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  type ActionResult,
  replyTicketAction,
} from "@/features/tickets/actions/reply-ticket-action";
import { formatFileSize, MAX_ATTACHMENT_SIZE, MAX_ATTACHMENT_SIZE_MB } from "@/utils/attachment";

interface ReplyComposerProps {
  ticketId: number;
  disabled?: boolean;
}

const initialState: ActionResult = { success: false };

export function ReplyComposer({ ticketId, disabled = false }: ReplyComposerProps) {
  const t = useTranslations("tickets.chat");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const boundAction = replyTicketAction.bind(null, ticketId);
  const [state, formAction, isPending] = useActionState(boundAction, initialState);
  const isSubmittingRef = useRef(false);

  // Clear input on success and release submit lock
  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setSelectedFile(null);
      setFileError(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
    isSubmittingRef.current = false;
  }, [state.success, state.error]);

  const isLocked = isPending || isSubmittingRef.current;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    if (isSubmittingRef.current || isPending || Boolean(fileError)) {
      e.preventDefault();
      return;
    }
    isSubmittingRef.current = true;
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFileError(null);
    const file = e.target.files?.[0];
    if (!file) {
      setSelectedFile(null);
      return;
    }

    if (file.size > MAX_ATTACHMENT_SIZE) {
      const formattedSize = formatFileSize(file.size);
      const errorMsg =
        t("fileSizeErrorDetailed", { size: formattedSize }) ||
        t("fileTooLarge", { maxSize: "5MB" }) ||
        `حجم فایل انتخابی (${formattedSize}) بیش از حد مجاز (${MAX_ATTACHMENT_SIZE_MB} مگابایت) است.`;
      setFileError(errorMsg);
      setSelectedFile(null);
      e.target.value = "";
      return;
    }

    setSelectedFile(file);
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setFileError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  if (disabled) {
    return (
      <div className="border-border bg-surface-sunken text-foreground-muted rounded-lg border p-5 text-center text-sm">
        {t("ticketClosedNotice")}
      </div>
    );
  }

  return (
    <div className="border-border bg-surface rounded-lg border p-5 shadow-xs">
      <h3 className="text-foreground mb-3 text-sm font-semibold">{t("sendReply")}</h3>

      <form ref={formRef} action={formAction} onSubmit={handleSubmit} className="space-y-4">
        <div>
          <Textarea
            name="Text"
            rows={4}
            required
            placeholder={t("replyPlaceholder")}
            className="resize-y"
            disabled={isLocked}
          />
        </div>

        {/* Attachment selection & preview */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <input
              ref={fileInputRef}
              id="attachment"
              name="attachment"
              type="file"
              onChange={handleFileChange}
              className="hidden"
              disabled={isLocked}
            />

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLocked}
              startIcon={<Paperclip className="size-3.5" />}
            >
              {selectedFile ? t("changeFile") : t("attachFile")} (حداکثر ۵ مگابایت)
            </Button>

            {selectedFile ? (
              <Chip onRemove={removeSelectedFile} removeLabel="حذف فایل" className="font-mono">
                {selectedFile.name} ({formatFileSize(selectedFile.size)})
              </Chip>
            ) : null}
          </div>

          {fileError ? <Alert variant="danger">{fileError}</Alert> : null}
        </div>

        {/* State feedback */}
        {state.error ? <Alert variant="danger">{state.error}</Alert> : null}

        {state.success ? <Alert variant="success">{t("sendReply")}</Alert> : null}

        {/* Submit button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            loading={isLocked}
            loadingText={t("sendingReply")}
            startIcon={<Send className="size-4" />}
          >
            {t("sendReply")}
          </Button>
        </div>
      </form>
    </div>
  );
}
