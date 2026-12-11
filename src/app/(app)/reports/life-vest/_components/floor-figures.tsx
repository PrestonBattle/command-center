import { formatCents } from "@/global/lib/money";
import type { LifeVestReport } from "../_lib/life-vest-report";

/** The floor and coverage as labelled figures, so each number keeps its name in print. */
export function FloorFigures({ report }: { report: LifeVestReport }) {
  const { floor, coverage } = report;
  const above = coverage.gapCents >= 0;
  const figures = [
    { label: "Floor per month", value: formatCents(floor.floorCents) },
    { label: "Per day", value: formatCents(report.perDayCents) },
    { label: coverage.isEstimate ? "Revenue (estimate)" : "Recurring revenue", value: formatCents(coverage.revenueCents) },
    { label: "Covered", value: floor.floorCents ? `${coverage.percent}%` : "—" },
    {
      label: "Against the floor",
      // Words, not just colour: "above" / "below".
      value: `${formatCents(Math.abs(coverage.gapCents))} ${above ? "above" : "below"}`,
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
