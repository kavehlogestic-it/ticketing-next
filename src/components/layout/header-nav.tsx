"use client";

import { Link, usePathname } from "@/i18n/navigation";

interface HeaderNavProps {
  items: { href: string; label: string }[];
}

/**
 * The pill links inside KavehHeader's navigation track. The current page gets
 * `aria-current="page"`, which KavehHeader styles as the raised active pill.
 */
export function HeaderNav({ items }: HeaderNavProps) {
  const pathname = usePathname();

  return (
    <>
      {items.map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className="nv-press rounded-full px-4 py-1.5 transition-colors"
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}
