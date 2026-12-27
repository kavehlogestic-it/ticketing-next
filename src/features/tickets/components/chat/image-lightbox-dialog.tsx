"use client";

import { Button, Dialog, DialogContent, DialogTitle } from "@darkalpha/nova-ui";
import { Download, ExternalLink } from "lucide-react";

interface ImageLightboxDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fileName: string;
  url: string;
}

export function ImageLightboxDialog({
  open,
  onOpenChange,
  fileName,
  url,
}: ImageLightboxDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="xl" closeLabel="بستن" className="p-2 sm:p-4">
        <div className="border-border flex flex-wrap items-center justify-between gap-2 border-b px-2 pe-10 pb-3">
          <DialogTitle className="max-w-md truncate text-sm font-bold">{fileName}</DialogTitle>
          <div className="flex items-center gap-2">
            <Button
              asChild
              size="sm"
              variant="outline"
              startIcon={<Download className="size-3.5" />}
            >
              <a href={url} download={fileName} target="_blank" rel="noreferrer">
                دانلود فایل اصلی
              </a>
            </Button>
            <Button
              asChild
              size="sm"
              variant="ghost"
              startIcon={<ExternalLink className="size-3.5" />}
            >
              <a href={url} target="_blank" rel="noreferrer">
                نمایش در تب جدید
              </a>
            </Button>
          </div>
        </div>

        <div className="flex max-h-[75vh] items-center justify-center overflow-auto p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={fileName}
            className="max-h-[70vh] w-auto max-w-full rounded-lg object-contain shadow-md"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
