import { Badge, Button, KavehAppIcon, KavehHeader, Separator, Skeleton } from "@darkalpha/nova-ui";
import { Headphones, Plus, User as UserIcon } from "lucide-react";
import { Suspense } from "react";

import { HeaderNav } from "@/components/layout/header-nav";
import { LogoutButton } from "@/components/layout/logout-button";
import { MobileNav } from "@/components/layout/mobile-nav";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { NotificationBell } from "@/features/notifications/components/notification-bell";
import { Link } from "@/i18n/navigation";
import { getStaticMessages } from "@/i18n/request";
import { isResponder } from "@/lib/auth/permissions";
import { getCurrentUserOrNull } from "@/lib/auth/session";

interface HeaderProps {
  locale?: string;
}

type CommonMessages = ReturnType<typeof getStaticMessages>["common"];

async function HeaderUserActions({ t }: { t: CommonMessages }) {
  const user = await getCurrentUserOrNull();
  const responder = isResponder(user);

  if (!user) {
    return (
      <Button asChild size="sm">
        <Link href="/">{t.actions.login}</Link>
      </Button>
    );
  }

  return (
    <>
      {!responder ? (
        <Button
          asChild
          size="sm"
          className="hidden lg:inline-flex"
          startIcon={<Plus className="size-4" />}
        >
          <Link href="/tickets/new">{t.nav.newTicket}</Link>
        </Button>
      ) : null}

      <NotificationBell />

      {/* Signed-in user pill */}
      <div className="border-border bg-surface-sunken flex max-w-[140px] items-center gap-1.5 rounded-full border px-2 py-1 text-xs sm:max-w-[220px] sm:gap-2 sm:px-3">
        {responder ? (
          <Headphones className="text-primary-text size-3.5 shrink-0" />
        ) : (
          <UserIcon className="text-foreground-muted size-3.5 shrink-0" />
        )}
        <span className="text-foreground truncate font-medium">
          {user.fullName || user.username}
        </span>
        <Badge
          size="sm"
          variant={responder ? "primary" : "neutral"}
          className="hidden shrink-0 sm:inline-flex"
        >
          {responder ? t.roles.responder : t.roles.user}
        </Badge>
      </div>

      <div className="hidden md:block">
        <LogoutButton />
      </div>

      <MobileNav user={user} responder={responder} t={t} />
    </>
  );
}

async function HeaderNavLinks({ t }: { t: CommonMessages }) {
  const user = await getCurrentUserOrNull();
  if (!user) return null;

  const responder = isResponder(user);
  const items = [
    { href: "/dashboard", label: t.nav.dashboard },
    { href: "/tickets", label: t.nav.tickets },
    ...(responder
      ? [
          { href: "/groups", label: t.nav.groups },
          { href: "/accounts", label: t.nav.accounts },
        ]
      : []),
  ];

  return <HeaderNav items={items} />;
}

export function Header({ locale = "fa" }: HeaderProps) {
  const t = getStaticMessages(locale).common;

  return (
    <KavehHeader
      variant="light"
      sticky
      className="z-40 shrink-0"
      logo={
        <Link href="/dashboard" className="text-foreground flex min-w-0 items-center gap-2.5">
          <KavehAppIcon size={36} variant="navy" label="" className="nv-grow" />
          <span className="sm:text-md truncate text-sm font-extrabold">
            <span className="inline sm:hidden">تیکتینگ</span>
            <span className="hidden sm:inline">{t.appName}</span>
          </span>
        </Link>
      }
      nav={
        <Suspense fallback={null}>
          <HeaderNavLinks t={t} />
        </Suspense>
      }
      actions={
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          <Suspense fallback={<Skeleton className="h-7 w-20 rounded-full sm:w-28" />}>
            <HeaderUserActions t={t} />
          </Suspense>
          <Separator orientation="vertical" className="mx-0.5 h-4" />
          <ThemeToggle />
        </div>
      }
    />
  );
}
