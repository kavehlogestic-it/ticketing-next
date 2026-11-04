"use client";

import { Button } from "@darkalpha/nova-ui";
import { Download, Eye, FileSpreadsheet, FileText, Image as ImageIcon } from "lucide-react";
import { useState } from "react";

import { ImageLightboxDialog } from "@/features/tickets/components/chat/image-lightbox-dialog";
import { getAttachmentUrl, getFileExtension, isImageAttachment } from "@/utils/attachment";

interface AttachmentPreviewProps {
  fileName: string;
  className?: string;
}

export function AttachmentPreview({ fileName, className = "" }: AttachmentPreviewProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const isImage = isImageAttachment(fileName);
  const ext = getFileExtension(fileName);
  const url = getAttachmentUrl(fileName);

  const getFileIcon = () => {
    if (isImage) return <ImageIcon className="text-info-text h-4 w-4" />;
    if (ext === "XLS" || ext === "XLSX" || ext === "CSV") {
      return <FileSpreadsheet className="text-success-text h-4 w-4" />;
    }
    return <FileText className="text-primary-text h-4 w-4" />;
  };

  return (
    <div className={`space-y-1.5 ${className}`}>
      {/* If Image: Compact thumbnail preview with click-to-view and download */}
      {isImage ? (
        <div className="space-y-1">
          <div className="group/image border-border bg-background/90 relative max-w-[200px] overflow-hidden rounded-lg border shadow-xs sm:max-w-[220px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={fileName}
              className="h-28 w-full cursor-pointer object-cover transition-transform duration-300 group-hover/image:scale-105 sm:h-32"
              onClick={() => setLightboxOpen(true)}
              loading="lazy"
            />

            {/* Hover Action Overlay */}
            <div className="bg-background/90 pointer-events-none absolute inset-0 flex items-center justify-center gap-1.5 p-1.5 opacity-0 backdrop-blur-sm transition-opacity group-hover/image:pointer-events-auto group-hover/image:opacity-100">
              <Button
                type="button"
                size="xs"
                variant="secondary"
                onClick={() => setLightboxOpen(true)}
                startIcon={<Eye className="size-3" />}
              >
                نمایش
              </Button>

              <Button asChild size="xs" startIcon={<Download className="size-3" />}>
                <a href={url} download={fileName} target="_blank" rel="noreferrer">
                  دانلود
                </a>
              </Button>
            </div>
          </div>

          {/* Compact Caption */}
          <div className="text-2xs text-foreground-muted flex max-w-[200px] items-center justify-between gap-1.5 font-mono sm:max-w-[220px]">
            <span className="max-w-[120px] truncate">{fileName}</span>
            <a
              href={url}
              download={fileName}
              target="_blank"
              rel="noreferrer"
              className="text-primary-text inline-flex shrink-0 items-center gap-0.5 hover:underline"
            >
              <Download className="h-2.5 w-2.5" />
              <span>دانلود</span>
            </a>
          </div>

          {/* Full Resolution Lightbox Modal */}
          <ImageLightboxDialog
            open={lightboxOpen}
            onOpenChange={setLightboxOpen}
            fileName={fileName}
            url={url}
          />
        </div>
      ) : (
        /* If Document / File: Sleek File Card with Direct Download */
        <div className="nv-lift border-border bg-background/90 hover:border-primary-border inline-flex max-w-md items-center justify-between gap-3 rounded-lg border p-2.5 font-mono text-xs shadow-xs transition-all sm:p-3">
          <div className="flex items-center gap-2.5 truncate">
            <div className="bg-surface-sunken flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
              {getFileIcon()}
            </div>
            <div className="flex flex-col truncate">
              <span className="text-foreground truncate font-semibold">{fileName}</span>
              <span className="text-2xs text-foreground-muted">فایل {ext || "ضمیمه"}</span>
            </div>
          </div>

          <Button
            asChild
            size="sm"
            variant="outline"
            className="shrink-0"
            startIcon={<Download className="size-3.5" />}
          >
            <a href={url} download={fileName} target="_blank" rel="noreferrer">
              دانلود
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
