import { formatCents } from "@/global/lib/money";

/**
 * What the bars and the dashed line are. Above the chart rather than on it,
 * so the floor's label never sits on top of a bar. Hidden from screen
 * readers: the chart's label already says all of this.
 */
export function RevenueLegend({ floorCents }: { floorCents: number }) {
  return (
    <ul aria-hidden className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-[var(--text-muted)]">
      <li className="flex items-center gap-2">
        <span className="size-3 rounded-sm bg-[var(--chart-bar)]" />
        Collected
      </li>
      {floorCents > 0 && (
        <li className="flex items-center gap-2">
          <span className="w-5 border-t-2 border-dashed border-[var(--chart-floor)]" />
          Floor {formatCents(floorCents)}
        </li>
      )}
    </ul>
  );
}
