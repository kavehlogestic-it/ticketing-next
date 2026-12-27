"use client";

import { Badge, SearchInput } from "@darkalpha/nova-ui";
import { useTranslations } from "next-intl";
import { useState } from "react";

interface TicketSearchBarProps {
  currentSearch: string;
  total: number;
  onSearchChange: (search: string) => void;
}

export function TicketSearchBar({ currentSearch, total, onSearchChange }: TicketSearchBarProps) {
  const t = useTranslations("tickets.list");
  const [value, setValue] = useState(currentSearch);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          onSearchChange(value);
        }}
        className="max-w-md flex-1"
      >
        <SearchInput
          name="search"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onClear={() => {
            setValue("");
            if (currentSearch) onSearchChange("");
          }}
          clearLabel="پاک کردن جستجو"
          placeholder={t("searchPlaceholder")}
          aria-label={t("searchPlaceholder")}
        />
      </form>

      <Badge variant="neutral" className="w-fit">
        {t("totalTickets", { count: total.toLocaleString() })}
      </Badge>
    </div>
  );
}
