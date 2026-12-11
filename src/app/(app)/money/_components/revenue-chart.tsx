import { formatCents } from "@/global/lib/money";
import { chartMax } from "../_lib/revenue-history";
import type { RevenueHistoryView } from "../_server/queries";

// Drawing units; the SVG scales to its container's width.
const W = 720;
const H = 260;
const PAD = { left: 64, right: 12, top: 18, bottom: 28 };
const PLOT_W = W - PAD.left - PAD.right;
const PLOT_H = H - PAD.top - PAD.bottom;

/**
 * Collected per month as bars, today's floor as a dashed line. Plain SVG
 * from the server: no chart library and no JavaScript sent. The legend
 * (RevenueLegend) names the line, so no label sits on the bars. Screen readers
 * get the summary in aria-label and the numbers in RevenueTable.
 */
export function RevenueChart({ view, summary }: { view: RevenueHistoryView; summary: string }) {
  const max = chartMax([...view.months.map((m) => m.cents), view.floorCents]);
  const y = (cents: number) => PAD.top + PLOT_H * (1 - cents / max);
  const slot = PLOT_W / view.months.length;
  const barW = slot * 0.6;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={summary} className="h-auto w-full">
      {[0, max / 2, max].map((tick) => (
        <g key={tick}>
          <line x1={PAD.left} x2={W - PAD.right} y1={y(tick)} y2={y(tick)} stroke="var(--divider)" />
          <text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end" fontSize="12" fill="var(--text-muted)">
            {formatCents(tick)}
          </text>
        </g>
      ))}

      {view.months.map((m, i) => {
        const x = PAD.left + i * slot + (slot - barW) / 2;
        return (
          <g key={m.label}>
            {m.cents > 0 && (
              <rect x={x} y={y(m.cents)} width={barW} height={y(0) - y(m.cents)} rx={3} fill="var(--chart-bar)" />
            )}
            <text x={x + barW / 2} y={H - 8} textAnchor="middle" fontSize="12" fill="var(--text-muted)">
              {m.shortLabel}
            </text>
          </g>
        );
      })}

      {view.floorCents > 0 && (
        <line
          x1={PAD.left}
          x2={W - PAD.right}
          y1={y(view.floorCents)}
          y2={y(view.floorCents)}
          stroke="var(--chart-floor)"
          strokeWidth={2}
          strokeDasharray="6 5"
        />
      )}
    </svg>
  );
}
