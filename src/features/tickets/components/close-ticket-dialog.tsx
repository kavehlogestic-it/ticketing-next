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
import { CheckCircle2, Lock } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { closeTicketAction } from "@/features/tickets/actions/close-ticket-action";

interface CloseTicketDialogProps {
  ticketId: number;
}

export function CloseTicketDialog({ ticketId }: CloseTicketDialogProps) {
  const t = useTranslations("tickets.dialogs");
  const tCommon = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCloseTicket = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await closeTicketAction(ticketId);
      if (res.success) {
        setOpen(false);
      } else {
        setError(res.error || "خطا در بستن تیکت");
      }
    } catch {
      setError("خطا در برقراری ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="border-danger-border text-danger-text hover:bg-danger-subtle"
          startIcon={<Lock className="size-3.5" />}
        >
          {t("closeTitle")}
        </Button>
      </DialogTrigger>

      <DialogContent size="sm" closeLabel={tCommon("actions.close")}>
        <DialogHeader>
          <DialogTitle>{t("closeTitle")}</DialogTitle>
          <DialogDescription>{t("closeDesc")}</DialogDescription>
        </DialogHeader>

        {error ? <Alert variant="danger">{error}</Alert> : null}

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={loading}>
            {tCommon("actions.cancel")}
          </Button>
          <Button
            type="button"
            variant="danger"
            onClick={handleCloseTicket}
            loading={loading}
            loadingText={t("closing")}
            startIcon={<CheckCircle2 className="size-4" />}
          >
            {t("confirmClose")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
