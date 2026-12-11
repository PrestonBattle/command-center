import { addMonths, monthOf, monthParam, type YearMonth } from "@/global/lib/dates";

/** One month's collected money. */
export type MonthCollected = { month: YearMonth; cents: number };

/**
 * Money actually received per month, for the `count` months ending with
 * `last`, oldest first. A payment counts in the month of its paid_on date
 * (already a calendar day in the org's timezone); unpaid ones don't count.
 * One-off payments are included like any other.
 */
export function collectedByMonth(
  payments: { amount_cents: number; paid_on: string | null }[],
  last: YearMonth,
  count = 12,
): MonthCollected[] {
  const months = Array.from({ length: count }, (_, i) => addMonths(last, i - (count - 1)));
  const totals = new Map(months.map((m) => [monthParam(m), 0]));
  for (const p of payments) {
    if (!p.paid_on) continue;
    const key = monthParam(monthOf(p.paid_on));
    const sum = totals.get(key);
    if (sum !== undefined) totals.set(key, sum + p.amount_cents);
  }
  return months.map((month) => ({ month, cents: totals.get(monthParam(month)) ?? 0 }));
}

/**
 * The top of the chart's scale: a round number at or above every value, so
 * the axis reads $5,000 rather than $4,817. Never zero, so an empty year
 * still draws a scale.
 */
export function chartMax(values: number[]): number {
  const top = Math.max(...values, 0);
  if (top <= 0) return 100_000; // $1,000
  const magnitude = 10 ** Math.floor(Math.log10(top));
  // Enough steps that the tallest bar fills most of the height.
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => s * magnitude >= top) ?? 10;
  return step * magnitude;
}

/** How many of the months collected at least the floor (none count when no floor is set). */
export function monthsAtFloor(months: MonthCollected[], floorCents: number): number {
  if (floorCents <= 0) return 0;
  return months.filter((m) => m.cents >= floorCents).length;
}
