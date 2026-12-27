"use client";

import { Tabs, TabsList, TabsTrigger } from "@darkalpha/nova-ui";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

import { usePathname, useRouter } from "@/i18n/navigation";

const ALL = "all";

const statusOptions = [
  { value: ALL, label: "همه" },
  { value: "در انتظار بررسی", label: "در انتظار بررسی" },
  { value: "در حال بررسی", label: "در حال بررسی" },
  { value: "در حال انجام", label: "در حال انجام" },
  { value: "خوانده شده", label: "خوانده شده" },
  { value: "بسته شده", label: "بسته شده" },
];

interface TicketStatusTabsProps {
  currentStatus: string;
}

/**
 * Status filter for the tickets list. It lives outside the list's Suspense
 * boundary, so it stays mounted while results reload and Nova's Tabs can slide
 * the active indicator to the new tab. The selection updates immediately and
 * the URL (and server results) follow in a transition.
 */
export function TicketStatusTabs({ currentStatus }: TicketStatusTabsProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [, startTransition] = useTransition();
  const [value, setValue] = useState(currentStatus || ALL);

  // Follow back/forward navigation.
  useEffect(() => {
    setValue(currentStatus || ALL);
  }, [currentStatus]);

  const handleChange = (next: string) => {
    setValue(next);
    const params = new URLSearchParams(searchParams?.toString() || "");
    if (next === ALL) params.delete("status");
    else params.set("status", next);
    params.set("page", "1");
    const query = params.toString();
    startTransition(() => {
      router.push((query ? `${pathname}?${query}` : pathname) as Parameters<typeof router.push>[0]);
    });
  };

  return (
    <Tabs
      variant="pills"
      value={value}
      onValueChange={handleChange}
      className="overflow-x-auto pb-1"
    >
      <TabsList aria-label="فیلتر وضعیت تیکت" className="flex-wrap">
        {statusOptions.map((opt) => (
          <TabsTrigger key={opt.value} value={opt.value} className="nv-press text-xs">
            {opt.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
}
