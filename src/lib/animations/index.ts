/**
 * Motion in this app is interaction-only and comes from Nova UI, so it follows
 * the Kaveh theme's motion tokens and switches off under reduced motion.
 * Content does not animate in on load or scroll.
 *
 * - Focus: `.nv-theme :focus-visible` rings settle in with `nv-focus-in` (globals.css).
 * - Hover: `nv-lift` (cards), `nv-grow` (icons), `nv-underline` (text links), `nv-glow`.
 * - Press: `nv-press` on custom clickable elements; nova Buttons press on their own,
 *   and `ripple` adds an ink ripple to a primary submit.
 * - Tab change: nova `Tabs` slide the active indicator and fade the new panel.
 * - Feedback: `animate-nv-shake` (errors), `animate-nv-bounce-in` (success),
 *   `animate-nv-pop-in` (icon swaps), `animate-nv-slide-down` (toasts/banners).
 */
export const INTERACTION_CLASSES = {
  lift: "nv-lift",
  grow: "nv-grow",
  press: "nv-press",
  underline: "nv-underline",
  glow: "nv-glow",
} as const;
