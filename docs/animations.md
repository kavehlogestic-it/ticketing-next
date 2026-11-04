# Animations

Motion in this app is **interaction-only**: things move when the user focuses, hovers, presses,
switches a tab or gets feedback on an action. Content does **not** animate in on page load or
scroll (no `Reveal`, staggered lists, count-ups or ambient loops).

Everything comes from **Nova UI** (`@darkalpha/nova-ui`), so it uses the Kaveh theme's motion
tokens (`--nv-duration-*`, `--nv-ease-*`) and collapses under `prefers-reduced-motion`.

## Focus

`src/styles/globals.css` gives every `:focus-visible` element inside the theme Nova's focus ring
with the `nv-focus-in` animation: the ring settles in from a wider offset instead of snapping on.
Nova controls (buttons, inputs, selects, tabs…) already do this themselves.

## Hover and press: Nova interaction classes

| Class | Effect | Used on |
| --- | --- | --- |
| `nv-lift` | Lifts with a soft shadow on hover / focus-within | KPI cards, login feature cards, attachment cards |
| `nv-press` | Squashes slightly while pressed | Ticket cards, header nav pills, mobile nav links, status tabs |
| `nv-grow` | Scales up a touch on hover | Header logo icon |
| `nv-underline` | Underline grows from the start edge (RTL-aware) | Ticket subject links, notification links |
| `nv-glow` | Primary glow on hover / focus | Available for featured actions |

Plain hover color changes use `transition-colors`. Nova `Button` / `IconButton` handle hover and
press themselves; add `ripple` for an ink ripple on a screen's primary submit (login, new ticket).

## Tab change

Nova `Tabs` slide the active indicator to the new tab and fade the new `TabsContent` in. For that
to show, the tabs must stay mounted: on the tickets page `TicketStatusTabs` sits **outside** the
keyed `Suspense` that reloads the results, updates its selection immediately and pushes the URL in
a transition. The results block then fades in (`animate-nv-fade-in`) when new data arrives.

## Feedback

| Class | Where |
| --- | --- |
| `animate-nv-shake` | Error alerts on login and ticket creation |
| `animate-nv-bounce-in` | Success alerts, the rating thank-you card |
| `animate-nv-pop-in` | Theme toggle icon swap (with a changing `key`) |
| `animate-nv-slide-down` / `animate-nv-slide-up` | Live-reply toast, offline bar, PWA install banner |

Dialogs, sheets, popovers, selects, toasts, pulsing status badges, skeleton shimmer and
`KavehLoader` animate themselves; don't add classes to them.

## Guidelines

1. Animate in response to the user, not on arrival.
2. Prefer a Nova interaction class over hand-written `transition`/`hover:translate` utilities.
3. Keep it to one effect per element (lift *or* grow *or* glow).
