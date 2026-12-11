import { GlassPanel } from "@/global/components/glass/glass-panel";
import { formatCents } from "@/global/lib/money";
import type { RevenueHistoryView } from "../_server/queries";
import { RevenueChart } from "./revenue-chart";
import { RevenueLegend } from "./revenue-legend";
import { RevenueTable } from "./revenue-table";

/** One sentence that says what the chart shows, for its label and for everyone. */
function summarize(view: RevenueHistoryView): string {
  const total = view.months.reduce((sum, m) => sum + m.cents, 0);
  const first = view.months[0]?.label;
  const last = view.months.at(-1)?.label;
  const floor = view.floorCents > 0
    ? ` ${view.atFloor} of ${view.months.length} months reached your floor of ${formatCents(view.floorCents)}.`
    : "";
  return `${formatCents(total)} collected from ${first} to ${last}.${floor}`;
}

/** "Last 12 months": collected per month against today's floor. Not interactive, so a server section. */
export async function RevenueHistorySection({ historyPromise }: { historyPromise: Promise<RevenueHistoryView> }) {
  const view = await historyPromise;
  const summary = summarize(view);

  return (
    <GlassPanel
      title="Last 12 months"
      description="Money received each month. The dashed line is your floor today; past floors aren't kept."
    >
      <p className="text-sm text-[var(--text-muted)]">{summary}</p>
      <RevenueLegend floorCents={view.floorCents} />
      <RevenueChart view={view} summary={summary} />
      <RevenueTable view={view} />
    </GlassPanel>
  );
}
