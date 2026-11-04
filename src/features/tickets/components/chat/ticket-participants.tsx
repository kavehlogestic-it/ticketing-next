import { Avatar, Tideband } from "@darkalpha/nova-ui";
import { Headphones } from "lucide-react";
import { useTranslations } from "next-intl";

interface TicketParticipantsProps {
  issuerName?: string;
}

export function TicketParticipants({ issuerName }: TicketParticipantsProps) {
  const t = useTranslations("tickets.meta");

  return (
    <section className="space-y-3">
      <Tideband size="sm">{t("participants")}</Tideband>

      <div className="space-y-2.5">
        <div className="border-border bg-surface-sunken flex items-center gap-2.5 rounded-lg border p-2.5">
          <Avatar size="sm" name={issuerName || t("issuer")} />
          <div className="truncate">
            <span className="text-foreground block truncate text-xs font-medium">
              {issuerName || t("issuer")}
            </span>
            <span className="text-2xs text-foreground-muted">{t("issuer")}</span>
          </div>
        </div>

        <div className="border-primary-border border-s-primary bg-primary-subtle flex items-center gap-2.5 rounded-lg border border-s-4 p-2.5">
          <Avatar
            size="sm"
            name={t("supportTeam")}
            fallback={<Headphones className="size-4" />}
            className="bg-secondary-solid text-secondary-on-solid"
          />
          <div className="truncate">
            <span className="text-foreground block truncate text-xs font-medium">
              {t("supportTeam")}
            </span>
            <span className="text-2xs text-primary-text">{t("responder")}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
