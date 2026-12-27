"use client";

import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  IconButton,
  KavehAppIcon,
} from "@darkalpha/nova-ui";
import { Download, Share, X } from "lucide-react";
import { useState } from "react";

import { usePWA } from "@/features/pwa/components/pwa-provider";

export function PWAInstallPrompt() {
  const { isInstallable, isInstalled, isIOS, showInstallBanner, installApp, dismissInstallPrompt } =
    usePWA();

  const [isInstalling, setIsInstalling] = useState(false);
  const [showIOSModal, setShowIOSModal] = useState(false);

  // If already installed or banner dismissed, don't show
  if (isInstalled || !showInstallBanner) {
    return null;
  }

  // Handle Chrome / Edge / Android native 1-click prompt
  const handleInstallClick = async () => {
    if (isIOS) {
      setShowIOSModal(true);
      return;
    }

    if (isInstallable) {
      setIsInstalling(true);
      try {
        await installApp();
      } finally {
        setIsInstalling(false);
      }
    }
  };

  const steps = [
    <>
      در پایین مرورگر Safari، روی دکمه{" "}
      <strong className="text-foreground inline-flex items-center gap-1">
        اشتراک‌گذاری <Share className="text-primary-text inline size-3.5" />
      </strong>{" "}
      (Share) ضربه بزنید.
    </>,
    <>
      منو را به پایین اسکرول کرده و گزینه{" "}
      <strong className="text-foreground">«Add to Home Screen»</strong> (افزودن به صفحه اصلی) را
      انتخاب فرمایید.
    </>,
    <>
      در گوشه بالا روی <strong className="text-foreground">«Add»</strong> بزنید تا آیکون اپلیکیشن به
      صفحه شما اضافه شود.
    </>,
  ];

  return (
    <>
      {/* Floating install banner */}
      <div className="animate-nv-slide-up fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+1rem)] z-40 sm:start-auto sm:end-6 sm:max-w-md">
        <div className="border-border bg-surface-raised relative flex items-center gap-3.5 overflow-hidden rounded-lg border p-3.5 shadow-xl">
          <span aria-hidden className="bg-primary absolute inset-x-0 top-0 h-[3px]" />
          <KavehAppIcon size={48} variant="navy" label="" />

          <div className="min-w-0 flex-1">
            <h2 className="text-foreground truncate text-xs font-bold sm:text-sm">
              نصب اپلیکیشن سامانه تیکتینگ
            </h2>
            <p className="text-2xs text-foreground-muted mt-0.5 line-clamp-1">
              دسترسی سریع، اعلان‌های زنده و کارکرد آفلاین
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <Button
              size="sm"
              onClick={handleInstallClick}
              loading={isInstalling}
              loadingText="در حال نصب..."
              startIcon={<Download className="size-3.5" />}
            >
              نصب
            </Button>
            <IconButton
              variant="ghost"
              size="sm"
              onClick={dismissInstallPrompt}
              aria-label="بستن پیام"
            >
              <X className="size-4" />
            </IconButton>
          </div>
        </div>
      </div>

      {/* iOS Safari installation guide */}
      <Dialog open={showIOSModal} onOpenChange={setShowIOSModal}>
        <DialogContent size="sm" closeLabel="بستن">
          <DialogHeader>
            <DialogTitle className="text-sm">راهنمای نصب در آیفون و آیپد (iOS)</DialogTitle>
          </DialogHeader>

          <ol className="text-foreground-secondary space-y-3 text-xs leading-relaxed">
            {steps.map((step, index) => (
              <li key={index} className="flex items-start gap-2.5">
                <span className="bg-primary text-2xs text-primary-on-solid flex size-5 shrink-0 items-center justify-center rounded-full font-bold">
                  {(index + 1).toLocaleString("fa-IR")}
                </span>
                <p>{step}</p>
              </li>
            ))}
          </ol>

          <DialogFooter>
            <Button
              fullWidth
              onClick={() => {
                setShowIOSModal(false);
                dismissInstallPrompt();
              }}
            >
              متوجه شدم
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
