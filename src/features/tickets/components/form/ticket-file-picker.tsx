"use client";

import { Alert, FileDropzone, FormField } from "@darkalpha/nova-ui";
import { Paperclip } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { formatFileSize, MAX_ATTACHMENT_SIZE, MAX_ATTACHMENT_SIZE_MB } from "@/utils/attachment";

interface TicketFilePickerProps {
  disabled?: boolean;
  onErrorChange?: (hasError: boolean) => void;
}

/**
 * Single-file attachment picker on Nova UI's FileDropzone. The dropzone submits
 * the file natively under `attachment`, so the server action receives it as before.
 */
export function TicketFilePicker({ disabled = false, onErrorChange }: TicketFilePickerProps) {
  const t = useTranslations("tickets.create");
  const [files, setFiles] = useState<File[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);

  return (
    <FormField
      label={t("attachment")}
      description={`حداکثر حجم مجاز: ${MAX_ATTACHMENT_SIZE_MB} مگابایت`}
      optional
    >
      <div className="space-y-2">
        <FileDropzone
          name="attachment"
          maxSize={MAX_ATTACHMENT_SIZE}
          files={files}
          disabled={disabled}
          onFilesChange={(next) => {
            setFiles(next);
            setFileError(null);
            onErrorChange?.(false);
          }}
          onReject={(rejections) => {
            const rejected = rejections[0];
            if (!rejected) return;
            const formattedSize = formatFileSize(rejected.file.size);
            setFileError(
              t("fileSizeErrorDetailed", { size: formattedSize }) ||
                `حجم فایل انتخابی (${formattedSize}) بیش از حد مجاز (${MAX_ATTACHMENT_SIZE_MB} مگابایت) است.`,
            );
            onErrorChange?.(true);
          }}
          title={
            <span className="inline-flex items-center gap-2">
              <Paperclip className="size-4" />
              {files.length ? t("changeFile") : t("chooseFile")}
            </span>
          }
          description="فایل را اینجا رها کنید یا برای انتخاب کلیک کنید"
          labels={{ browse: t("chooseFile"), removeFile: (name) => `حذف ${name}` }}
        />

        {fileError ? <Alert variant="danger">{fileError}</Alert> : null}
      </div>
    </FormField>
  );
}
