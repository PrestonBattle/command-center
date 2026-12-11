import { daysBetween } from "@/global/lib/dates";
import type { LeadRow } from "@/global/types/supabase/types";

/** How far back the close stats look. */
export const CLOSE_WINDOW_DAYS = 90;

/** Win rate and time to close over the window. Null fields mean "nothing to measure yet". */
export type CloseStats = {
  won: number;
  lost: number;
  /** won ÷ (won + lost), 0–1; null when nothing closed in the window. */
  winRate: number | null;
  /** Average whole days from created to won; null when nothing was won. */
  avgDaysToWin: number | null;
};

/**
 * Leads that closed (won or lost) in the last CLOSE_WINDOW_DAYS, by when
 * they last changed stage. stage_changed_at is the most recent move, so a
 * lead moved again after closing counts from that later date.
 */
export function closeStats(
  leads: Pick<LeadRow, "stage" | "stage_changed_at" | "created_at">[],
  today: string,
): CloseStats {
  let won = 0;
  let lost = 0;
  let wonDays = 0;
  for (const l of leads) {
    if (l.stage !== "won" && l.stage !== "lost") continue;
    const closedOn = l.stage_changed_at.slice(0, 10);
    const age = daysBetween(closedOn, today);
    if (age < 0 || age > CLOSE_WINDOW_DAYS) continue;
    if (l.stage === "lost") {
      lost += 1;
      continue;
    }
    won += 1;
    wonDays += Math.max(0, daysBetween(l.created_at.slice(0, 10), closedOn));
  }
  return {
    won,
    lost,
    winRate: won + lost > 0 ? won / (won + lost) : null,
    avgDaysToWin: won > 0 ? Math.round(wonDays / won) : null,
  };
}
