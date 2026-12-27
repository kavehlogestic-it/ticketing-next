"use client";

import { Button } from "@darkalpha/nova-ui";
import { LogOut } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTransition } from "react";

import { signOut } from "@/features/auth/sign-out";

export function LogoutButton() {
  const t = useTranslations("common");
  const [isPending, startTransition] = useTransition();

  const handleLogout = () => {
    startTransition(signOut);
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleLogout}
      loading={isPending}
      loadingText={t("actions.loggingOut")}
      className="text-foreground-muted hover:text-danger-text"
      title={t("actions.logout")}
      startIcon={<LogOut className="size-4" />}
    >
      <span className="hidden sm:inline">{t("actions.logout")}</span>
    </Button>
  );
}
