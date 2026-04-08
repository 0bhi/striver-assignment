/** Local calendar date at noon to avoid DST edge cases */
export function calendarDate(
  year: number,
  monthIndex: number,
  day: number,
): Date {
  return new Date(year, monthIndex, day, 12, 0, 0, 0);
}

export function monthKey(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}`;
}

export function dayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function startOfDayTs(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export function sameDay(a: Date, b: Date): boolean {
  return startOfDayTs(a) === startOfDayTs(b);
}

/** Inclusive range check */
function stripTime(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function rangeBounds(
  rangeStart: Date | null,
  rangeEnd: Date | null,
): { lo: Date; hi: Date } | null {
  if (!rangeStart) return null;
  const b = rangeEnd ?? rangeStart;
  const t1 = startOfDayTs(rangeStart);
  const t2 = startOfDayTs(b);
  return {
    lo: t1 <= t2 ? stripTime(rangeStart) : stripTime(b),
    hi: t1 >= t2 ? stripTime(rangeStart) : stripTime(b),
  };
}

export function isDayInRange(
  year: number,
  monthIndex: number,
  day: number,
  rangeStart: Date | null,
  rangeEnd: Date | null,
): boolean {
  const bounds = rangeBounds(rangeStart, rangeEnd);
  if (!bounds) return false;
  const t = startOfDayTs(calendarDate(year, monthIndex, day));
  return t >= startOfDayTs(bounds.lo) && t <= startOfDayTs(bounds.hi);
}

export function isRangeStartCell(
  year: number,
  monthIndex: number,
  day: number,
  rangeStart: Date | null,
  rangeEnd: Date | null,
): boolean {
  const bounds = rangeBounds(rangeStart, rangeEnd);
  if (!bounds) return false;
  return sameDay(calendarDate(year, monthIndex, day), bounds.lo);
}

export function isRangeEndCell(
  year: number,
  monthIndex: number,
  day: number,
  rangeStart: Date | null,
  rangeEnd: Date | null,
): boolean {
  const bounds = rangeBounds(rangeStart, rangeEnd);
  if (!bounds) return false;
  return sameDay(calendarDate(year, monthIndex, day), bounds.hi);
}

export function normalizedRangeKey(start: Date, end: Date | null): string {
  const bounds = rangeBounds(start, end);
  if (!bounds) return "";
  return `${dayKey(bounds.lo)}_${dayKey(bounds.hi)}`;
}

export function buildMonthGrid(year: number, monthIndex: number): (number | null)[] {
  const first = new Date(year, monthIndex, 1);
  const startWeekday = first.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
export { WEEKDAYS };

/** Sample US holidays (2026) for visual markers — creative extra */
export const HOLIDAY_LABELS: Record<string, string> = {
  "2026-01-01": "New Year's Day",
  "2026-01-19": "MLK Day",
  "2026-02-16": "Presidents' Day",
  "2026-05-25": "Memorial Day",
  "2026-07-04": "Independence Day",
  "2026-09-07": "Labor Day",
  "2026-10-12": "Columbus Day",
  "2026-11-11": "Veterans Day",
  "2026-11-26": "Thanksgiving",
  "2026-12-25": "Christmas",
};

export function holidayForDay(
  year: number,
  monthIndex: number,
  day: number,
): string | undefined {
  const k = dayKey(calendarDate(year, monthIndex, day));
  return HOLIDAY_LABELS[k];
}

/** Hero images paired by month index 0–11 */
export const MONTH_HERO_IMAGES: string[] = [
  "https://images.unsplash.com/photo-1483664851905-2c14183ddd17?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1518834341539-d8e6230450fe?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1462275646964-a0e3386b89fa?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1508261200676-7259500c4cfb?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1512389142860-0c07d3f733c2?auto=format&fit=crop&w=900&q=80",
];
