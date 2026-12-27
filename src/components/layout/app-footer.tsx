"use client";

import { HorizonDivider, KavehMark } from "@darkalpha/nova-ui";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/helpers/cn";

interface AppFooterProps {
  className?: string;
  subtext?: string;
}

/** The compact app footer: the Kaveh Horizon, the anchor and the copyright line. */
export function AppFooter({ className, subtext }: AppFooterProps) {
  const t = useTranslations("common");
  const year = new Date().getFullYear();

  return (
    <footer className={cn("bg-surface/60 mt-auto", className)}>
      <HorizonDivider variant="fade" />
      <div className="text-foreground-muted flex flex-wrap items-center justify-center gap-2 px-4 py-4 text-center text-xs">
        <KavehMark size={16} variant="solid" title="" />
        <span>
          © {year} {subtext || t("appName")} — تمامی حقوق محفوظ است.
        </span>
      </div>
    </footer>
  );
}
