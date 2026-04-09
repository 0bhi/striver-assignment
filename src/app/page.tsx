import CalendarShell from "@/components/CalendarShell";

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="border-b border-[var(--cal-border)] bg-[var(--cal-paper)] px-4 py-6 sm:px-8">
        <h1 className="text-center font-[family-name:var(--font-cal-display)] text-3xl font-semibold tracking-tight text-[var(--cal-ink)] sm:text-4xl">
          Interactive wall calendar
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-center text-sm text-[var(--cal-muted)]">
          Select a start and end date on the grid. Use month memos and
          selection notes — stored locally in your browser.
        </p>
      </header>
      <main className="flex flex-1 flex-col">
        <CalendarShell />
      </main>
    </div>
  );
}
