/**
 * The app's design system is Nova UI with the Kaveh theme. Components come
 * from `@darkalpha/nova-ui`; colors, radii, type and motion are its CSS
 * custom properties (`--nv-*`) and the matching Tailwind utilities
 * (`bg-surface`, `text-foreground-muted`, `border-primary-border`, …).
 *
 * This module re-exports the few values TypeScript code needs directly, such
 * as brand hex colors for canvas/SVG drawing or the PWA theme color.
 */
import { getResolvedTheme, kavehBrandColors } from "@darkalpha/nova-ui";

import { APP_THEME } from "@/config/theme";

/** Kaveh brand hex colors: KMS navy for structure, Kaveh orange for actions. */
export const brandColors = kavehBrandColors;

/** The fully resolved Kaveh theme (both color modes, fonts, radius, motion). */
export const resolvedTheme = getResolvedTheme(APP_THEME);
