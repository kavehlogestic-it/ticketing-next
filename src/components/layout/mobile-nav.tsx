"use client";

import {
  Badge,
  Button,
  cn,
  IconButton,
  KavehAppIcon,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@darkalpha/nova-ui";
import {
  FolderKanban,
  Headphones,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Ticket as TicketIcon,
  User as UserIcon,
  Users,
} from "lucide-react";
import { useState } from "react";

import { signOut } from "@/features/auth/sign-out";
import { Link, usePathname } from "@/i18n/navigation";
import type { User } from "@/types/ticket";

interface MobileNavProps {
  user: User | null;
  responder: boolean;
  t: {
    nav: {
      dashboard: string;
      tickets: string;
      newTicket: string;
      groups: string;
      accounts: string;
    };
    roles: {
      responder: string;
      user: string;
    };
    actions: {
      logout: string;
      login: string;
    };
    appName: string;
  };
}

export function MobileNav({ user, responder, t }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  const navItems = [
    { href: "/dashboard", label: t.nav.dashboard, icon: LayoutDashboard },
    { href: "/tickets", label: t.nav.tickets, icon: TicketIcon },
    ...(!responder ? [{ href: "/tickets/new", label: t.nav.newTicket, icon: Plus }] : []),
    ...(responder
      ? [
          { href: "/groups", label: t.nav.groups, icon: FolderKanban },
          { href: "/accounts", label: t.nav.accounts, icon: Users },
        ]
      : []),
  ];

  return (
    <>
      <IconButton
        variant="ghost"
        size="sm"
        onClick={() => setOpen(true)}
        className="md:hidden"
        aria-label="منوی ناوبری"
      >
        <Menu className="size-5" />
      </IconButton>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="end" className="flex w-[300px] max-w-[85vw] flex-col gap-4 p-5">
          <SheetHeader className="border-border border-b pb-3">
            <div className="flex items-center gap-2.5">
              <KavehAppIcon size={32} variant="navy" label="" />
              <SheetTitle className="text-md font-bold">{t.appName}</SheetTitle>
            </div>
          </SheetHeader>

          {user ? (
            <div className="border-border bg-surface-sunken flex items-center gap-3 rounded-lg border p-3">
              <div className="bg-primary-subtle text-primary-on-subtle flex size-9 shrink-0 items-center justify-center rounded-lg">
                {responder ? <Headphones className="size-4" /> : <UserIcon className="size-4" />}
              </div>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-foreground truncate text-xs font-semibold">
                  {user.fullName || user.username}
                </p>
                <Badge size="sm" variant={responder ? "primary" : "neutral"}>
                  {responder ? t.roles.responder : t.roles.user}
                </Badge>
              </div>
            </div>
          ) : null}

          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "nv-press flex items-center gap-3 rounded-lg border-s-4 px-3.5 py-2.5 text-sm font-semibold transition-colors",
                    active
                      ? "border-primary bg-primary-subtle text-primary-on-subtle"
                      : "text-foreground-secondary hover:bg-surface-hover hover:text-foreground border-transparent",
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="border-border mt-auto border-t pt-3">
            {user ? (
              <form action={signOut}>
                <Button
                  type="submit"
                  variant="ghost"
                  fullWidth
                  className="text-danger-text justify-start"
                  startIcon={<LogOut className="size-4" />}
                >
                  {t.actions.logout}
                </Button>
              </form>
            ) : (
              <Button asChild fullWidth onClick={() => setOpen(false)}>
                <Link href="/">{t.actions.login}</Link>
              </Button>
            )}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
