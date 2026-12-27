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
  FormField,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@darkalpha/nova-ui";
import { Check, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { changeStatusAction } from "@/features/tickets/actions/change-status-action";
import { TicketStatusBadge } from "@/features/tickets/components/ticket-status-badge";
import { RESPONDER_STATUS_OPTIONS } from "@/lib/constants/ticket-status";

interface ChangeStatusDialogProps {
  ticketId: number;
  currentStatus: string;
}

export function ChangeStatusDialog({ ticketId, currentStatus }: ChangeStatusDialogProps) {
  const t = useTranslations("tickets.dialogs");
  const tCommon = useTranslations("common");
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState(currentStatus || "در حال انجام");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (next) {
      // The status may have changed since this page was opened.
      setStatus(currentStatus || "در حال انجام");
      setError(null);
    }
    setOpen(next);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await changeStatusAction(ticketId, status);
      if (res.success) {
        setOpen(false);
      } else {
        setError(res.error || "خطا در تغییر وضعیت تیکت");
      }
    } catch {
      setError("خطا در برقراری ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" startIcon={<RefreshCw className="size-3.5" />}>
          {t("changeStatusTitle")}
        </Button>
      </DialogTrigger>

      <DialogContent size="sm" closeLabel={tCommon("actions.close")}>
        <DialogHeader>
          <DialogTitle>{t("changeStatusTitle")}</DialogTitle>
          <DialogDescription>{t("changeStatusDesc")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <FormField id="ticket-status" label={t("selectStatus")} disabled={loading}>
            <Select value={status} onValueChange={setStatus} disabled={loading}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {RESPONDER_STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    <TicketStatusBadge status={opt.value} size="sm" showDot />
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          {error ? <Alert variant="danger">{error}</Alert> : null}
        </div>

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={loading}>
            {tCommon("actions.cancel")}
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            loading={loading}
            loadingText={t("savingStatus")}
            startIcon={<Check className="size-4" />}
          >
            {t("saveStatus")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
