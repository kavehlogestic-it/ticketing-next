# Design System

The app is built on **[Nova UI](https://www.npmjs.com/package/@darkalpha/nova-ui)** (`@darkalpha/nova-ui`)
with the **Kaveh** theme: KMS navy (`#295097`) for structure, text and links, Kaveh orange
(`#f37537`) for actions only, and a Deep Harbour navy dark mode.

## Setup

| Piece | Where |
| --- | --- |
| Theme provider (`theme="kaveh"`, Vazirmatn fonts, RTL/locale, `<Toaster>`) | `src/components/providers/theme-provider.tsx` |
| Theme constants (`APP_THEME`, `THEME_STORAGE_KEY`) | `src/config/theme.ts` |
| No-flash dark mode script (`<ThemeScript>`) | `src/app/[locale]/layout.tsx` |
| Tailwind v4 + Nova tokens | `src/styles/globals.css` (`@import "tailwindcss"; @import "@darkalpha/nova-ui/tailwind.css";`) |
| Brand colors / resolved theme for TS code | `src/lib/design-system/index.ts` |

Nova's `tailwind.css` replaces Tailwind's default palette with semantic tokens, so classes like
`bg-red-500` or `text-gray-600` do not exist. Use the tokens instead:

| Purpose | Utilities |
| --- | --- |
| Page / panels | `bg-background`, `bg-surface`, `bg-surface-raised`, `bg-surface-sunken`, `hover:bg-surface-hover` |
| Text | `text-foreground`, `text-foreground-secondary`, `text-foreground-muted`, `text-foreground-disabled` |
| Lines | `border-border`, `border-border-strong`, `divide-border` |
| Brand | `bg-primary` (orange, actions only), `text-primary-text` / `bg-primary-subtle` / `border-primary-border` (navy tints), `bg-secondary-solid` (navy) |
| Status | `{success,warning,danger,info,accent,neutral}` × `-solid`, `-subtle`, `-text`, `-border` (e.g. `bg-danger-subtle text-danger-text`) |
| Type scale | `text-2xs` … `text-7xl` (note `text-md`, not `text-base`, is the body size) |
| Motion | `animate-nv-fade-in`, `animate-nv-slide-up`, `animate-nv-pulse`, … |

Dark mode follows `[data-nv-mode="dark"]`; the tokens switch automatically, so `dark:` overrides
are rarely needed.

## Components

Import everything from `@darkalpha/nova-ui`; there is no local `components/ui` kit.

- **Primitives:** `Button` (`primary`, `outline`, `ghost`, `danger`, `glass`, `link`, with
  `loading`, `startIcon`, `endIcon`), `IconButton`, `Badge` (tones + `dot`/`pulse`), `Input`,
  `Textarea`, `SearchInput`, `PasswordInput`, `InputGroup`, `Select`, `Switch`, `Rating`,
  `FormField` (label, error and ARIA wiring), `Alert`, `Skeleton`, `Spinner`.
- **Overlays:** `Dialog`, `Sheet`, `Popover`, `Tooltip`, `NotificationCenter`, `Toaster` / `toast`.
- **Data & chat:** `Tabs`, `Pagination`, `MessageList`, `MessageGroup`, `Message`, `ChatComposer`,
  `FileDropzone`, `Avatar`, `CopyButton`, `LineChart` / `BarChart` / `DonutChart`.
- **Kaveh kit:** `KavehHeader`, `KavehPageHeader`, `KavehCard`, `KavehKpiCard`, `KavehTable`,
  `KavehNotice`, `KavehEmptyState`, `KavehLoader`, `KavehServiceCard`, `KavehAppIcon`, `KavehMark`,
  `HorizonDivider`, `Tideband`, `BrandStat`.

App-level wrappers that stay in this repo:

- `components/common/empty-state.tsx` — `KavehEmptyState` with app defaults.
- `components/forms/form-field.tsx` / `text-field.tsx` — Nova `FormField` bound to react-hook-form.
- `features/tickets/components/ticket-status-badge.tsx` — maps ticket statuses to Badge tones
  (`lib/constants/ticket-status.ts`).

## Best Practices

1. Reach for a Nova or Kaveh component before writing markup; compose with `className` only for layout.
2. Use semantic tokens, never raw hex or palette classes (brand hex values live in `brandColors`).
3. Orange is for the primary action on a screen; everything else is navy, neutral or a status tone.
4. Use logical properties (`ms-*`, `pe-*`, `start-*`, `border-s-*`) so layouts work in RTL and LTR.
5. Give icon-only buttons an `aria-label` (Nova's `IconButton` requires one).
