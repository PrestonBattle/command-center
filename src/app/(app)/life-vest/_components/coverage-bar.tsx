import Glass from "@/global/components/glass/glass";
import { formatCents } from "@/global/lib/money";
import { coverageLabel } from "../_lib/coverage";
import type { LifeVestView } from "../_server/queries";
import { CoverageStat } from "./coverage-stat";

/**
 * Where you stand against the floor, in one strip beside the tabs, so it's
 * there while you edit costs or try a what-if.
 */
export function CoverageBar({ revenueCents, floorCents, revenueIsEstimate, biggestClient }: LifeVestView["coverage"]) {
  const gap = revenueCents - floorCents;
  // The bar runs to 150% of the floor so being over still shows headroom.
  const scale = Math.max(floorCents * 1.5, revenueCents, 1);
  const share = biggestClient && revenueCents ? Math.round((biggestClient.monthlyCents / revenueCents) * 100) : 0;

  if (floorCents === 0) {
    return (
      <Glass className="rounded-3xl px-5 py-4 text-sm text-[var(--text-muted)]">
        Add your monthly costs to see how much of them your clients cover.
      </Glass>
    );
  }

  return (
    <Glass className="grid grid-cols-2 items-center gap-x-5 gap-y-4 rounded-3xl px-5 py-3 lg:grid-cols-[minmax(8.5rem,1.2fr)_auto_auto_minmax(6.5rem,1.2fr)]">
      <div className="flex flex-col gap-2">
        <p className="whitespace-nowrap font-display text-lg font-bold leading-tight tabular-nums">{coverageLabel(revenueCents, floorCents)}</p>
        <div
          role="img"
          aria-label={`Revenue ${formatCents(revenueCents)} against a floor of ${formatCents(floorCents)}`}
          className="relative h-1.5 rounded-full bg-[var(--surface-inset)] ring-1 ring-[var(--divider)]"
        >
          <div className={`h-full rounded-full ${gap >= 0 ? "bg-[var(--ok)]" : "bg-[var(--warn)]"}`} style={{ width: `${(revenueCents / scale) * 100}%` }} />
          <div aria-hidden className="absolute -inset-y-1 w-0.5 rounded-full bg-[var(--text)]" style={{ left: `${(floorCents / scale) * 100}%` }} />
        </div>
      </div>
      <dl className="contents">
        <CoverageStat label={revenueIsEstimate ? "Revenue (estimate)" : "Monthly revenue"} value={formatCents(revenueCents)} />
        <CoverageStat label={gap >= 0 ? "Cushion" : "Short by"} value={formatCents(Math.abs(gap))} />
        <CoverageStat label="Biggest client" value={biggestClient ? `${share}%` : "—"} hint={biggestClient?.name} />
      </dl>
    </Glass>
  );
}
