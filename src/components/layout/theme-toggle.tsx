"use client";

import { IconButton, useTheme } from "@darkalpha/nova-ui";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const { resolvedMode, setMode } = useTheme();
  const isDark = resolvedMode === "dark";

  return (
    <IconButton
      variant="ghost"
      size="sm"
      aria-label={isDark ? "حالت روشن" : "حالت تاریک"}
      onClick={() => setMode(isDark ? "light" : "dark")}
    >
      {isDark ? (
        <Sun key="sun" className="animate-nv-pop-in size-4" />
      ) : (
        <Moon key="moon" className="animate-nv-pop-in size-4" />
      )}
    </IconButton>
  );
}
