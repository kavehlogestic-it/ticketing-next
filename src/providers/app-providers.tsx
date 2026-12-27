import type { ReactNode } from "react";

import { ThemeProvider } from "@/components/providers/theme-provider";
import { NotificationProvider } from "@/features/notifications/components/notification-provider";
import { PWAInstallPrompt } from "@/features/pwa/components/pwa-install-prompt";
import { PWAProvider } from "@/features/pwa/components/pwa-provider";

interface AppProvidersProps {
  children: ReactNode;
  accountId?: number;
  locale: string;
}

/**
 * Single composition root for every client-side provider.
 * Integrates the Nova UI Kaveh theme, Real-time Notifications, and PWA capabilities.
 */
export function AppProviders({ children, accountId, locale }: AppProvidersProps) {
  return (
    <ThemeProvider locale={locale}>
      <PWAProvider>
        <NotificationProvider accountId={accountId}>{children}</NotificationProvider>
        <PWAInstallPrompt />
      </PWAProvider>
    </ThemeProvider>
  );
}
