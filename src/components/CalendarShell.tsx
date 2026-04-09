"use client";

import dynamic from "next/dynamic";

const WallCalendar = dynamic(() => import("@/components/WallCalendar"), {
  ssr: false,
  loading: () => (
    <div className="flex flex-1 items-center justify-center py-24 text-[var(--cal-muted)]">
      Loading calendar…
    </div>
  ),
});

export default function CalendarShell() {
  return <WallCalendar />;
}
