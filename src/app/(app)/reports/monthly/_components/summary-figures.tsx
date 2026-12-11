import { formatCents } from "@/global/lib/money";
import type { MonthlyReport } from "../_lib/monthly-report";

/** The month in five numbers, as a definition list so each figure has its label. */
export function SummaryFigures({ report }: { report: MonthlyReport }) {
  const above = report.vsFloorCents >= 0;
  const figures = [
    { label: "Received", value: formatCents(report.receivedCents) },
    { label: "Expected", value: formatCents(report.expectedCents) },
    { label: "Collected", value: report.collectedPercent === null ? "—" : `${report.collectedPercent}%` },
    { label: "Floor", value: formatCents(report.floorCents) },
    {
      label: "Against the floor",
      // Words, not just colour: "above" / "below".
      value: `${formatCents(Math.abs(report.vsFloorCents))} ${above ? "above" : "below"}`,
      tone: above ? "text-[var(--ok)]" : "text-[var(--bad)]",
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-5">
      {figures.map((f) => (
        <div key={f.label} className="flex flex-col gap-0.5">
          <dt className="text-sm text-[var(--text-muted)]">{f.label}</dt>
          <dd className={`font-display text-2xl font-bold tabular-nums ${f.tone ?? ""}`}>{f.value}</dd>
        </div>
      ))}
    </dl>
  );
}
