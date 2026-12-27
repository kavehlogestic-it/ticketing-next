"use client";

import { KavehAppIcon, KavehLoader } from "@darkalpha/nova-ui";
import { useEffect, useState } from "react";

interface PWASplashScreenProps {
  isStandalone: boolean;
}

export function PWASplashScreen({ isStandalone }: PWASplashScreenProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isFading, setIsFading] = useState(false);

  useEffect(() => {
    // Only trigger full animated splash screen when launching in standalone PWA mode
    if (isStandalone) {
      setIsVisible(true);
      const fadeTimer = setTimeout(() => {
        setIsFading(true);
      }, 900);

      const hideTimer = setTimeout(() => {
        setIsVisible(false);
      }, 1400);

      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(hideTimer);
      };
    }
  }, [isStandalone]);

  if (!isVisible) return null;

  return (
    <div
      className={`pointer-events-none fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#071730] text-white transition-opacity duration-500 select-none ${
        isFading ? "opacity-0" : "opacity-100"
      }`}
    >
      <div className="animate-nv-fade-in flex flex-col items-center gap-6">
        <KavehAppIcon size={112} variant="sunset" label="" className="shadow-xl" />

        <div className="space-y-1.5 text-center">
          <h1 className="text-xl font-bold tracking-tight">سامانه پشتیبانی و تیکتینگ</h1>
          <p className="text-xs font-medium text-white/70">
            در حال آماده‌سازی و همگام‌سازی اطلاعات...
          </p>
        </div>

        <KavehLoader variant="ring" size={40} tone="reversed" label="در حال بارگذاری" />
      </div>
    </div>
  );
}
