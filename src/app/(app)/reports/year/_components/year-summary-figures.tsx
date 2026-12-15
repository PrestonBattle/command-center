import { formatMonth } from "@/global/lib/dates";
import { formatCents } from "@/global/lib/money";
import type { YearReport } from "../_lib/year-report";

/** The year in a few numbers, as a definition list so each figure has its label. */
export function YearSummaryFigures({ report }: { report: YearReport }) {
  // "Sep": short enough that "Sep · $5,800" stays on one line.
  const month = (m: number) => formatMonth({ year: report.year, month: m }).slice(0, 3);
  const figures = [
    { label: "Received", value: formatCents(report.totalCents) },
    { label: "Average a month", value: report.monthsElapsed > 0 ? formatCents(report.averageCents) : "—" },
    { label: "Months above the floor", value: report.monthsElapsed > 0 ? `${report.monthsAboveFloor} of ${report.monthsElapsed}` : "—" },
    { label: "Best month", value: report.best ? `${month(report.best.month)} · ${formatCents(report.best.receivedCents)}` : "—" },
    { label: "Weakest month", value: report.worst ? `${month(report.worst.month)} · ${formatCents(report.worst.receivedCents)}` : "—" },
    { label: "Today's floor", value: formatCents(report.floorCents) },
  ];

  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
      {figures.map((f) => (
        <div key={f.label} className="flex flex-col gap-0.5">
          <dt className="text-sm text-[var(--text-muted)]">{f.label}</dt>
          <dd className="font-display text-2xl font-bold tabular-nums">{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}
