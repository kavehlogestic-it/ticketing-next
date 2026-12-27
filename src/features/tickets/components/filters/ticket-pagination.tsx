"use client";

import { Pagination } from "@darkalpha/nova-ui";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/helpers/cn";

interface TicketPaginationProps {
  page: number;
  totalPages: number;
  isPending: boolean;
  onPageChange: (page: number) => void;
}

export function TicketPagination({
  page,
  totalPages,
  isPending,
  onPageChange,
}: TicketPaginationProps) {
  const t = useTranslations("tickets.list");

  if (totalPages <= 1) return null;

  return (
    <div
      className={cn(
        "border-border flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-xs",
        isPending && "pointer-events-none opacity-60",
      )}
      aria-busy={isPending}
    >
      <span className="text-foreground-muted">
        {t("pageOf", { current: page.toLocaleString(), total: totalPages.toLocaleString() })}
      </span>

      <Pagination
        size="sm"
        page={page}
        pageCount={totalPages}
        onPageChange={onPageChange}
        label="صفحه‌بندی تیکت‌ها"
        previousLabel={t("prev")}
        nextLabel={t("next")}
        pageLabel={(p) => `صفحه ${p}`}
      />
    </div>
  );
}
