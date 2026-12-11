import { Stat } from "@/global/components/layout";
import { CLOSE_WINDOW_DAYS } from "../_lib/close-stats";
import type { LeadsView } from "../_server/queries";

/**
 * Win rate and time to close over the last 90 days. A server section: two
 * numbers, nothing to interact with.
 */
export async function CloseStatsSection({ viewPromise }: { viewPromise: Promise<LeadsView> }) {
  const { closeStats: s } = await viewPromise;
  const closed = s.won + s.lost;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Stat
        compact
        label="Win rate"
        value={s.winRate === null ? "—" : `${Math.round(s.winRate * 100)}%`}
        hint={closed === 0 ? `No leads won or lost in the last ${CLOSE_WINDOW_DAYS} days` : `${s.won} won of ${closed} closed, last ${CLOSE_WINDOW_DAYS} days`}
        info={`Leads you marked Won, out of all you marked Won or Lost in the last ${CLOSE_WINDOW_DAYS} days.`}
      />
      <Stat
        compact
        label="Time to close"
        value={s.avgDaysToWin === null ? "—" : `${s.avgDaysToWin} ${s.avgDaysToWin === 1 ? "day" : "days"}`}
        hint={s.avgDaysToWin === null ? "Shows once you win a lead" : "Average, from adding a lead to winning it"}
        info={`Average days from adding a lead to moving it to Won, for leads won in the last ${CLOSE_WINDOW_DAYS} days.`}
      />
    </div>
  );
}
