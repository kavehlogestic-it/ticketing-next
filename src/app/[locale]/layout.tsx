import "@/styles/globals.css";

import { KavehLoader, ThemeScript } from "@darkalpha/nova-ui";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { Suspense } from "react";

import { Header } from "@/components/layout/header";
import { THEME_STORAGE_KEY } from "@/config/theme";
import { getStaticMessages } from "@/i18n/request";
import { routing } from "@/i18n/routing";
import { getCurrentUser } from "@/lib/auth/session";
import { getAccessToken } from "@/lib/auth/token-store";
import { cn } from "@/lib/helpers/cn";
import { AppProviders } from "@/providers/app-providers";

export const instant = false;

const vazirmatn = localFont({
  src: [
    {
      path: "../../../public/fonts/Vazirmatn-Thin.ttf",
      weight: "100",
      style: "normal",
    },
    {
      path: "../../../public/fonts/Vazirmatn-ExtraLight.ttf",
      weight: "200",
      style: "normal",
    },
    {
      path: "../../../public/fonts/Vazirmatn-Light.ttf",
      weight: "300",
      style: "normal",
    },
    {
      path: "../../../public/fonts/Vazirmatn-Regular.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../../../public/fonts/Vazirmatn-Medium.ttf",
      weight: "500",
      style: "normal",
    },
    {
      path: "../../../public/fonts/Vazirmatn-SemiBold.ttf",
      weight: "600",
      style: "normal",
    },
    {
      path: "../../../public/fonts/Vazirmatn-Bold.ttf",
      weight: "700",
      style: "normal",
    },
    {
      path: "../../../public/fonts/Vazirmatn-ExtraBold.ttf",
      weight: "800",
      style: "normal",
    },
    {
      path: "../../../public/fonts/Vazirmatn-Black.ttf",
      weight: "900",
      style: "normal",
    },
  ],
  variable: "--font-vazirmatn",
  display: "swap",
});

type Props = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#295097" },
    { media: "(prefers-color-scheme: dark)", color: "#071730" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const messages = getStaticMessages(locale);
  const metadata = messages.metadata as { title?: string; description?: string };

  return {
    title: metadata?.title || "سامانه پشتیبانی و تیکتینگ",
    description: metadata?.description || "سیستم تیکتینگ سازمانی",
    manifest: "/manifest.json",
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: "تیکتینگ",
    },
    icons: {
      icon: [
        { url: "/favicon.png", sizes: "192x192", type: "image/png" },
        { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
      shortcut: ["/favicon.png"],
    },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as (typeof routing.locales)[number])) {
    notFound();
  }

  const messages = getStaticMessages(locale);
  const currentUser = await getCurrentUser();
  const token = await getAccessToken();

  return (
    <html
      lang={locale}
      dir={locale === "fa" ? "rtl" : "ltr"}
      className={vazirmatn.variable}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript storageKey={THEME_STORAGE_KEY} />
      </head>
      <body
        className={cn(
          "flex h-[100dvh] max-h-[100dvh] min-h-[100dvh] flex-col overflow-hidden antialiased",
          vazirmatn.className,
        )}
      >
        <NextIntlClientProvider messages={messages} locale={locale}>
          <AppProviders currentUser={currentUser} token={token} locale={locale}>
            <Header locale={locale} />
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              <Suspense
                fallback={
                  <div className="flex flex-1 items-center justify-center p-8">
                    <KavehLoader variant="ring" size={56} label="در حال بارگذاری" />
                  </div>
                }
              >
                {children}
              </Suspense>
            </div>
          </AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
