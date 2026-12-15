import { paymentsToCheck, scheduleForMonth, scheduleTotals, type ScheduledPayment } from "@/global/lib/billing";
import { addMonths, monthOf } from "@/global/lib/dates";
import { earlierOverdue } from "./earlier-overdue";

type ScheduleInput = Omit<Parameters<typeof scheduleForMonth>[0], "month">;

/** This month's money as the dashboard and the weekly email both read it. */
export type MonthMoney = {
  rows: ScheduledPayment[];
  totals: ReturnType<typeof scheduleTotals>;
  /** Unpaid and past due, this month and recent months. */
  overdue: ScheduledPayment[];
  /** Assumed-paid payments old enough to ask "did this come in?" about. */
  toCheck: ScheduledPayment[];
};

/**
 * The current month's schedule, its totals, what's overdue and what to
 * confirm. Pure, so the dashboard (signed in) and the weekly email (sent by
 * the scheduled job) can't drift apart on what "overdue" or "to check" means.
 */
export function monthMoney(input: ScheduleInput): MonthMoney {
  const month = monthOf(input.today);
  const rows = scheduleForMonth({ ...input, month });
  return {
    rows,
    totals: scheduleTotals(rows),
    overdue: [...earlierOverdue(month, input), ...rows.filter((r) => r.status === "overdue")],
    // The ask window can reach back into last month (14 days).
    toCheck: paymentsToCheck([...scheduleForMonth({ ...input, month: addMonths(month, -1) }), ...rows], input.today),
  };
}
