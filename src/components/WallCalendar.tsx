"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  buildMonthGrid,
  calendarDate,
  dayKey,
  holidayForDay,
  isDayInRange,
  isRangeEndCell,
  isRangeStartCell,
  monthKey,
  MONTH_HERO_IMAGES,
  normalizedRangeKey,
  rangeBounds,
  sameDay,
  WEEKDAYS,
} from "@/lib/calendar";

const STORAGE_KEY = "wall-calendar-v1";

type Persisted = {
  memos: Record<string, string>;
  notes: Record<string, string>;
};

function loadPersisted(): Persisted {
  if (typeof window === "undefined") return { memos: {}, notes: {} };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { memos: {}, notes: {} };
    const p = JSON.parse(raw) as Persisted;
    return {
      memos: typeof p.memos === "object" && p.memos ? p.memos : {},
      notes: typeof p.notes === "object" && p.notes ? p.notes : {},
    };
  } catch {
    return { memos: {}, notes: {} };
  }
}

function savePersisted(p: Persisted) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
}

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function WallCalendar() {
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [rangeStart, setRangeStart] = useState<Date | null>(null);
  const [rangeEnd, setRangeEnd] = useState<Date | null>(null);
  const [monthMemo, setMonthMemo] = useState("");
  const [selectionNote, setSelectionNote] = useState("");
  const [persisted, setPersisted] = useState<Persisted>({
    memos: {},
    notes: {},
  });
  const [mounted, setMounted] = useState(false);
  const [panelEnter, setPanelEnter] = useState(true);

  const mk = monthKey(viewYear, viewMonth);

  useEffect(() => {
    setMounted(true);
    setPersisted(loadPersisted());
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const p = loadPersisted();
    setMonthMemo(p.memos[mk] ?? "");
  }, [mk, mounted]);

  const bounds = rangeBounds(rangeStart, rangeEnd);
  const rangeStorageKey = useMemo(() => {
    if (!bounds) return "";
    return normalizedRangeKey(rangeStart!, rangeEnd);
  }, [bounds, rangeStart, rangeEnd]);

  useEffect(() => {
    if (!mounted || !rangeStorageKey) {
      setSelectionNote("");
      return;
    }
    const p = loadPersisted();
    setSelectionNote(p.notes[rangeStorageKey] ?? "");
  }, [rangeStorageKey, mounted]);

  const persistMemo = useCallback(
    (value: string) => {
      setPersisted((prev) => {
        const next = {
          ...prev,
          memos: { ...prev.memos, [mk]: value },
        };
        savePersisted(next);
        return next;
      });
    },
    [mk],
  );

  const persistSelectionNote = useCallback(
    (value: string) => {
      if (!rangeStorageKey) return;
      setPersisted((prev) => {
        const next = {
          ...prev,
          notes: { ...prev.notes, [rangeStorageKey]: value },
        };
        savePersisted(next);
        return next;
      });
    },
    [rangeStorageKey],
  );

  const handleDayClick = (day: number) => {
    const clicked = calendarDate(viewYear, viewMonth, day);
    if (!rangeStart || (rangeStart && rangeEnd)) {
      setRangeStart(clicked);
      setRangeEnd(null);
      return;
    }
    setRangeEnd(clicked);
  };

  const goMonth = (delta: number) => {
    setPanelEnter(false);
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
    requestAnimationFrame(() => setPanelEnter(true));
  };

  const goToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setRangeStart(calendarDate(today.getFullYear(), today.getMonth(), today.getDate()));
    setRangeEnd(null);
  };

  const grid = useMemo(
    () => buildMonthGrid(viewYear, viewMonth),
    [viewYear, viewMonth],
  );

  const heroSrc = MONTH_HERO_IMAGES[viewMonth] ?? MONTH_HERO_IMAGES[0];

  const selectionSummary = bounds
    ? bounds.lo.getTime() === bounds.hi.getTime()
      ? dayKey(bounds.lo)
      : `${dayKey(bounds.lo)} → ${dayKey(bounds.hi)}`
    : "Click a day to set the start of your range, then another day for the end.";

  return (
    <div className="wall-calendar-root mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div
        className={[
          "flex flex-col overflow-hidden rounded-2xl border border-[var(--cal-border)] bg-[var(--cal-paper)] shadow-[var(--cal-shadow)] lg:min-h-[560px] lg:flex-row",
          "motion-safe:transition-transform motion-safe:duration-300",
          panelEnter ? "motion-safe:opacity-100" : "motion-safe:opacity-90 motion-safe:scale-[0.99]",
        ].join(" ")}
      >
        {/* Hero — wall calendar visual anchor */}
        <div className="relative flex min-h-[220px] flex-shrink-0 flex-col justify-end lg:min-h-0 lg:w-[min(42%,420px)] lg:max-w-md">
          <div className="absolute inset-0">
            <Image
              src={heroSrc}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 420px"
              priority
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
              aria-hidden
            />
          </div>
          <div className="relative z-[1] p-6 text-white">
            <p className="font-sans text-xs font-medium uppercase tracking-[0.2em] text-white/80">
              Wall calendar
            </p>
            <h2 className="mt-1 font-[family-name:var(--font-cal-display)] text-4xl font-semibold leading-tight sm:text-5xl">
              {MONTH_NAMES[viewMonth]}
            </h2>
            <p className="mt-2 text-sm text-white/85">{viewYear}</p>
          </div>
          {/* Binding rings decoration */}
          <div
            className="absolute left-1/2 top-3 z-[2] flex -translate-x-1/2 gap-3 lg:left-6 lg:translate-x-0"
            aria-hidden
          >
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="h-4 w-4 rounded-full border-2 border-white/50 bg-white/10 shadow-inner ring-1 ring-black/20"
              />
            ))}
          </div>
        </div>

        {/* Calendar + notes */}
        <div className="flex min-w-0 flex-1 flex-col border-t border-[var(--cal-border)] lg:border-l lg:border-t-0">
          <div className="flex flex-1 flex-col lg:flex-row">
            <div className="min-w-0 flex-1 p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => goMonth(-1)}
                    className="cal-btn flex h-11 min-w-11 items-center justify-center rounded-lg border border-[var(--cal-border)] bg-[var(--cal-surface)] text-lg leading-none text-[var(--cal-ink)] touch-manipulation"
                    aria-label="Previous month"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={() => goMonth(1)}
                    className="cal-btn flex h-11 min-w-11 items-center justify-center rounded-lg border border-[var(--cal-border)] bg-[var(--cal-surface)] text-lg leading-none text-[var(--cal-ink)] touch-manipulation"
                    aria-label="Next month"
                  >
                    ›
                  </button>
                </div>
                <button
                  type="button"
                  onClick={goToday}
                  className="rounded-lg border border-[var(--cal-accent)] bg-[var(--cal-accent-soft)] px-4 py-2 text-sm font-medium text-[var(--cal-accent-ink)] touch-manipulation"
                >
                  Today
                </button>
              </div>

              <div
                className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] font-semibold uppercase tracking-wide text-[var(--cal-muted)] sm:text-xs"
                role="row"
              >
                {WEEKDAYS.map((w) => (
                  <div key={w} className="py-2" role="columnheader">
                    {w}
                  </div>
                ))}
              </div>

              <div
                className="mt-1 grid grid-cols-7 gap-1"
                role="grid"
                aria-label={`Calendar for ${MONTH_NAMES[viewMonth]} ${viewYear}`}
              >
                {grid.map((cell, idx) => {
                  if (cell === null) {
                    return (
                      <div
                        key={`e-${idx}`}
                        className="aspect-square min-h-[40px] sm:min-h-[44px]"
                      />
                    );
                  }
                  const day = cell;
                  const inRange = isDayInRange(
                    viewYear,
                    viewMonth,
                    day,
                    rangeStart,
                    rangeEnd,
                  );
                  const isStart = isRangeStartCell(
                    viewYear,
                    viewMonth,
                    day,
                    rangeStart,
                    rangeEnd,
                  );
                  const isEnd = isRangeEndCell(
                    viewYear,
                    viewMonth,
                    day,
                    rangeStart,
                    rangeEnd,
                  );
                  const isToday = sameDay(
                    calendarDate(viewYear, viewMonth, day),
                    today,
                  );
                  const holiday = holidayForDay(viewYear, viewMonth, day);
                  const singleDay = bounds && bounds.lo.getTime() === bounds.hi.getTime();

                  let cellBg = "bg-[var(--cal-surface)]";
                  if (inRange && !isStart && !isEnd) {
                    cellBg = "bg-[var(--cal-range-mid)]";
                  } else if (inRange && (isStart || isEnd)) {
                    cellBg = singleDay
                      ? "bg-[var(--cal-range-single)]"
                      : isStart
                        ? "bg-[var(--cal-range-start-bg)]"
                        : "bg-[var(--cal-range-end-bg)]";
                  }

                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleDayClick(day)}
                      className={[
                        "relative flex aspect-square min-h-[40px] min-w-0 flex-col items-center justify-center rounded-lg border text-sm font-medium touch-manipulation sm:min-h-[44px]",
                        cellBg,
                        "border-[var(--cal-border)] text-[var(--cal-ink)]",
                        isStart &&
                          "z-[1] ring-2 ring-[var(--cal-range-start-ring)] ring-offset-2 ring-offset-[var(--cal-paper)]",
                        isEnd &&
                          !singleDay &&
                          "z-[1] ring-2 ring-[var(--cal-range-end-ring)] ring-offset-2 ring-offset-[var(--cal-paper)]",
                        singleDay &&
                          isStart &&
                          "ring-2 ring-[var(--cal-range-single-ring)] ring-offset-2 ring-offset-[var(--cal-paper)]",
                        "hover:border-[var(--cal-accent)] active:scale-[0.97]",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      aria-label={`${MONTH_NAMES[viewMonth]} ${day}, ${viewYear}${holiday ? `, ${holiday}` : ""}`}
                    >
                      <span>{day}</span>
                      {holiday && (
                        <span
                          className="mt-0.5 h-1 w-1 rounded-full bg-[var(--cal-holiday)]"
                          title={holiday}
                        />
                      )}
                      {isToday && (
                        <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--cal-accent)]" />
                      )}
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 text-xs text-[var(--cal-muted)]">
                <span className="font-medium text-[var(--cal-ink)]">Range:</span>{" "}
                {selectionSummary}
              </p>
            </div>

            {/* Notes panel */}
            <aside className="w-full border-t border-[var(--cal-border)] bg-[var(--cal-notes-bg)] p-4 sm:p-6 lg:w-[min(100%,340px)] lg:border-l lg:border-t-0">
              <h3 className="font-[family-name:var(--font-cal-display)] text-xl font-semibold text-[var(--cal-ink)]">
                Notes
              </h3>
              <p className="mt-1 text-xs text-[var(--cal-muted)]">
                Month memo persists in this browser. Notes attach to the selected
                date range.
              </p>

              <label className="mt-4 block text-sm font-medium text-[var(--cal-ink)]">
                Month memo
                <textarea
                  value={monthMemo}
                  onChange={(e) => {
                    setMonthMemo(e.target.value);
                    persistMemo(e.target.value);
                  }}
                  rows={4}
                  className="mt-2 w-full resize-y rounded-lg border border-[var(--cal-border)] bg-[var(--cal-surface)] p-3 text-sm text-[var(--cal-ink)] placeholder:text-[var(--cal-muted)] focus:border-[var(--cal-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--cal-accent-soft)]"
                  placeholder={`Plans, reminders, or themes for ${MONTH_NAMES[viewMonth]}…`}
                />
              </label>

              <label className="mt-5 block text-sm font-medium text-[var(--cal-ink)]">
                Note for selection
                {!bounds && (
                  <span className="ml-1 font-normal text-[var(--cal-muted)]">
                    (pick dates on the grid)
                  </span>
                )}
                <textarea
                  value={selectionNote}
                  disabled={!bounds}
                  onChange={(e) => {
                    setSelectionNote(e.target.value);
                    persistSelectionNote(e.target.value);
                  }}
                  rows={5}
                  className="mt-2 w-full resize-y rounded-lg border border-[var(--cal-border)] bg-[var(--cal-surface)] p-3 text-sm text-[var(--cal-ink)] placeholder:text-[var(--cal-muted)] focus:border-[var(--cal-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--cal-accent-soft)] disabled:cursor-not-allowed disabled:opacity-50"
                  placeholder={
                    bounds
                      ? "Meeting notes, trip ideas, deadlines…"
                      : "Select a start date, then an end date."
                  }
                />
              </label>

              {bounds && (
                <p className="mt-2 text-xs text-[var(--cal-muted)]">
                  Saved for <span className="font-mono">{rangeStorageKey}</span>
                </p>
              )}
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
