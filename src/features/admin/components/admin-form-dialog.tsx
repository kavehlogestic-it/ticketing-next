"use client";

import {
  Alert,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@darkalpha/nova-ui";
import { useTranslations } from "next-intl";
import { type FormEvent, type ReactNode, useState, useTransition } from "react";

import type { AdminResult } from "@/features/admin/actions/admin-actions";

interface AdminFormDialogProps {
  trigger: ReactNode;
  title: string;
  description: string;
  submitLabel: string;
  danger?: boolean;
  action: (formData: FormData) => Promise<AdminResult>;
  children?: ReactNode;
}

/** A dialog around one form: stays open with the error if saving fails, closes when it works. */
export function AdminFormDialog({
  trigger,
  title,
  description,
  submitLabel,
  danger = false,
  action,
  children,
}: AdminFormDialogProps) {
  const t = useTranslations("common.actions");
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    // Not a form action: React would reset the fields when saving fails.
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError(null);
    startTransition(async () => {
      try {
        const result = await action(formData);
        if (result.success) setOpen(false);
        else setError(result.error ?? "خطا در انجام عملیات");
      } catch {
        setError("خطا در برقراری ارتباط با سرور");
      }
    });
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setError(null);
      }}
    >
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent size="sm" closeLabel={t("close")}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>

          {children}
          {error ? <Alert variant="danger">{error}</Alert> : null}

          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
              disabled={isPending}
            >
              {t("cancel")}
            </Button>
            <Button
              type="submit"
              variant={danger ? "danger" : undefined}
              loading={isPending}
              loadingText={t("loading")}
            >
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
