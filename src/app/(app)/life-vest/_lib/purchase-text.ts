import { addMonths, formatMonth, formatShortDate, monthOf, type YearMonth } from "@/global/lib/dates";
import { formatCents } from "@/global/lib/money";
import { financedMonthlyCents, purchaseCentsInMonth, type PurchaseTerms } from "@/global/lib/purchases";

/** "December", without the year: purchases only ever sit near today. */
export function monthName(month: YearMonth): string {
  return formatMonth(month).split(" ")[0];
}

/** The two choices for a purchase paid in full, named after its real months. */
export function spreadOptions(startsOn: string): { value: "1" | "2"; label: string }[] {
  const month = monthOf(startsOn);
  return [
    { value: "1", label: `${monthName(month)} only` },
    { value: "2", label: `Split with ${monthName(addMonths(month, 1))}` },
  ];
}

/** When and how a purchase counts, in one line: "Split across December and January, $450 each". */
export function describePurchase(p: PurchaseTerms): string {
  const start = monthOf(p.starts_on);
  if (p.payment_frequency) {
    const payment = formatCents(p.payment_cents ?? 0);
    const every =
      p.payment_frequency === "monthly" ? `${payment} a month` : `${payment} every 2 weeks, about ${formatCents(financedMonthlyCents(p))} a month`;
    if (p.paid_off_on) return `${every}. Paid off ${formatShortDate(p.paid_off_on)}`;
    if (p.term_months === null) return `${every} until you mark it paid off`;
    // The year matters here: 36 months ends in a December too.
    return `${every} through ${formatMonth(addMonths(start, p.term_months - 1))}`;
  }
  if (p.spread_months === 1) return `All in ${monthName(start)}`;
  const each = formatCents(purchaseCentsInMonth(p, start));
  return `Split across ${monthName(start)} and ${monthName(addMonths(start, 1))}, ${each} each`;
}
