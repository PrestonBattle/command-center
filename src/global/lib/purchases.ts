import type { ExpenseRow, ExpenseScope, PurchaseRow } from "@/global/types/supabase/types";
import { monthOf, monthsBetween, parseIso, type YearMonth } from "./dates";
import { floorFromSaved } from "./floor-form";

/*
 * One-time and financed purchases, and what each comes to in a given month.
 * They join the monthly costs for that month only, so the floor's own
 * formula (floor.ts) never changes.
 */

/** Bought after this day, a purchase carries into the next month by default. */
export const CARRY_OVER_AFTER_DAY = 15;

/** 26 payments a year over 12 months: some months have three, so use the average. */
const BIWEEKLY_PER_MONTH = 26 / 12;

/** The parts of a purchase that decide when and how much it counts. */
export type PurchaseTerms = Pick<
  PurchaseRow,
  "amount_cents" | "starts_on" | "spread_months" | "payment_frequency" | "payment_cents" | "term_months" | "paid_off_on"
>;

/** A cost that applies in one month: a monthly expense, or a purchase's share of it. */
export type MonthCost = Pick<ExpenseRow, "scope" | "category" | "label" | "amount_cents">;

/** Months a purchase covers unless the person says otherwise: this one, or this and the next. */
export function defaultSpreadMonths(startsOn: string): 1 | 2 {
  return parseIso(startsOn).day > CARRY_OVER_AFTER_DAY ? 2 : 1;
}

/** One financed purchase's monthly cost, however often it's paid. */
export function financedMonthlyCents(p: Pick<PurchaseRow, "payment_frequency" | "payment_cents">): number {
  const payment = p.payment_cents ?? 0;
  return p.payment_frequency === "biweekly" ? Math.round(payment * BIWEEKLY_PER_MONTH) : payment;
}

/** Months of payments to cover the price, before any interest. A check on the term someone picks. */
export function monthsToPayOff(p: Pick<PurchaseRow, "amount_cents" | "payment_frequency" | "payment_cents">): number {
  const monthly = financedMonthlyCents(p);
  return monthly > 0 ? Math.ceil(p.amount_cents / monthly) : 0;
}

/**
 * What a purchase adds to a month's costs, in cents.
 * - Paid in full: the price, or half in each of two months (an odd cent goes
 *   in the first, so the halves always add up to the price).
 * - Financed: its monthly cost from the first payment on. It stops when its
 *   term runs out or with the month it's marked paid off, whichever is first;
 *   earlier months keep it, so history is right.
 */
export function purchaseCentsInMonth(p: PurchaseTerms, month: YearMonth): number {
  const since = monthsBetween(monthOf(p.starts_on), month);
  if (since < 0) return 0;

  if (p.payment_frequency) {
    const paidOff = p.paid_off_on !== null && monthsBetween(monthOf(p.paid_off_on), month) >= 0;
    const ended = p.term_months !== null && since >= p.term_months;
    return paidOff || ended ? 0 : financedMonthlyCents(p);
  }
  if (since >= p.spread_months) return 0;
  const half = Math.floor(p.amount_cents / 2);
  if (p.spread_months === 1) return p.amount_cents;
  return since === 0 ? p.amount_cents - half : half;
}

/** Where a purchase stands in a month: counting, not started, or over. */
export function purchaseState(p: PurchaseTerms, month: YearMonth): "active" | "upcoming" | "past" {
  if (purchaseCentsInMonth(p, month) > 0) return "active";
  if (p.paid_off_on === null && monthsBetween(month, monthOf(p.starts_on)) > 0) return "upcoming";
  return "past";
}

/** A month's purchases as costs, labelled so they stand out in a list of monthly ones. */
export function purchaseCosts(
  purchases: (PurchaseTerms & { scope: ExpenseScope; label: string })[],
  month: YearMonth,
): MonthCost[] {
  return purchases
    .map((p) => ({
      scope: p.scope,
      category: null,
      label: `${p.label} (${p.payment_frequency ? "financed" : "one-time"})`,
      amount_cents: purchaseCentsInMonth(p, month),
    }))
    .filter((c) => c.amount_cents > 0);
}

/** The floor for one month: monthly costs plus whatever purchases count in it. */
export function floorInMonth(expenses: MonthCost[], purchases: PurchaseRow[], month: YearMonth, taxRate: number): number {
  return floorFromSaved([...expenses, ...purchaseCosts(purchases, month)], taxRate);
}
