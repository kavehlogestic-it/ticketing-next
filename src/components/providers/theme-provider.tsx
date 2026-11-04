"use client";

import { ThemeProvider as NovaThemeProvider, Toaster } from "@darkalpha/nova-ui";
import type { ReactNode } from "react";

import { APP_THEME, THEME_STORAGE_KEY } from "@/config/theme";

const vazirmatn = "var(--font-vazirmatn), Tahoma, system-ui, sans-serif";

interface ThemeProviderProps {
  children: ReactNode;
  locale: string;
}

/**
 * Applies the Nova UI Kaveh theme to the whole app: KMS navy for structure and
 * text, Kaveh orange for actions. Fonts are swapped for Vazirmatn so Persian
 * copy renders properly, and direction/locale follow the active route locale.
 */
export function ThemeProvider({ children, locale }: ThemeProviderProps) {
  const isFa = locale === "fa";

  return (
    <NovaThemeProvider
      theme={APP_THEME}
      storageKey={THEME_STORAGE_KEY}
      dir={isFa ? "rtl" : "ltr"}
      locale={isFa ? "fa-IR" : "en-US"}
      fonts={{ sans: vazirmatn, display: vazirmatn }}
      className="flex min-h-0 flex-1 flex-col"
    >
      {children}
      <Toaster position={isFa ? "bottom-start" : "bottom-end"} />
    </NovaThemeProvider>
  );
}
