# Interactive wall calendar

Next.js (App Router) implementation of a **wall-calendar** style UI: hero imagery per month, an inclusive **day range selector** with distinct styles for start, end, and in-between days, and an integrated **notes** area (month memo + notes keyed to the selected range). Data persists in **`localStorage`** — no backend.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm start
```

## Design choices

- **Client-only calendar:** `CalendarShell` loads `WallCalendar` with `next/dynamic` and `ssr: false` so `localStorage` reads run only in the browser (no hydration mismatch).
- **Layout:** Large screens use a split panel (hero + calendar + notes); small screens stack vertically with 44px minimum touch targets on day cells.
- **State:** Range selection uses two clicks (start then end); a third pair of clicks starts a new range. Changing month clears the selection to avoid off-screen ranges.
- **Persistence:** One JSON blob under `wall-calendar-v1` stores `memos` by `YYYY-MM` and `notes` by normalized `YYYY-MM-DD_YYYY-MM-DD` keys.
- **Extras:** Decorative binding rings, subtle month transition, sample **US holiday** dots for 2026, and system **dark mode** via CSS variables.

