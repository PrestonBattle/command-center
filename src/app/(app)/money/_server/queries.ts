import "server-only";

import { cache } from "react";
import { getCurrentOrg } from "@/global/data";
import { scheduleForMonth, scheduleTotals, type ScheduledPayment } from "@/global/lib/billing";
import { formatMonth, monthOf, monthParam, parseMonthParam, todayIso, type YearMonth } from "@/global/lib/dates";
import { floorInMonth } from "@/global/lib/purchases";
import { earlierOverdue } from "../../_lib/earlier-overdue";
import { loadBusiness } from "../../_lib/load-business";
import { collectedByMonth, monthsAtFloor } from "../_lib/revenue-history";

// The month view and the 12-month history both need the same tables; one
// load per request serves both sections.
const loadMoney = cache(loadBusiness);
import { oneOffsForMonth, type OneOffPayment } from "../_lib/one-offs";

/** Which month the page shows, and whether it's this one. */
export type MoneyMonth = { month: YearMonth; isCurrent: boolean };

/** Everything the Money page shows for one month. */
export type MoneyView = {
  totals: ReturnType<typeof scheduleTotals>;
  floorCents: number;
  /** This month's scheduled payments. */
  rows: ScheduledPayment[];
  /** Unpaid payments from recent months; only filled in for this month. */
  earlier: ScheduledPayment[];
  /** Payments with no service, received this month. Not in `totals` (see the PR for G3). */
  oneOffs: OneOffPayment[];
  /** Who a one-off payment can be from, by name. */
  clients: { id: string; name: string }[];
  /** Today in the org's timezone: the default date for a recorded payment. */
  today: string;
};

/**
 * Reads ?month= against today in the org's timezone. The page awaits this
 * one: it needs the month for its title and month nav straight away, and
 * the org it reads was already loaded by the app layout (getCurrentOrg is
 * cached per request), so it costs nothing.
 */
export async function getMoneyMonth(param: string | undefined): Promise<MoneyMonth> {
  const org = await getCurrentOrg();
  const thisMonth = monthOf(todayIso(org.timezone));
  const month = parseMonthParam(param, thisMonth);
  return { month, isCurrent: monthParam(month) === monthParam(thisMonth) };
}

/** The month's schedule, its totals, the floor, and (for this month) older unpaid payments. */
export async function getMoneyView({ month, isCurrent }: MoneyMonth): Promise<MoneyView> {
  const data = await loadMoney();
  const scheduleInput = { today: data.today, clients: data.clients, services: data.services, payments: data.payments };
  const rows = scheduleForMonth({ ...scheduleInput, month });

  return {
    totals: scheduleTotals(rows),
    floorCents: floorInMonth(data.expenses, data.purchases, month, data.org.tax_reserve_rate),
    rows,
    earlier: isCurrent ? earlierOverdue(month, scheduleInput) : [],
    oneOffs: oneOffsForMonth(data.payments, data.clients, month),
    clients: data.clients.map((c) => ({ id: c.id, name: c.name })).sort((a, b) => a.name.localeCompare(b.name)),
    today: data.today,
  };
}

/** The last 12 months of money actually received, against today's floor from monthly costs (a one-time purchase shouldn't raise the line for every month). */
export type RevenueHistoryView = {
  months: { label: string; shortLabel: string; cents: number }[];
  floorCents: number;
  /** Months that collected at least the floor. */
  atFloor: number;
};

/** Collected per month for the year ending this month (not the month being viewed). */
export async function getRevenueHistory(): Promise<RevenueHistoryView> {
  const data = await loadMoney();
  const months = collectedByMonth(data.received, data.thisMonth);
  return {
    months: months.map((m) => ({
      label: formatMonth(m.month),
      shortLabel: formatMonth(m.month).slice(0, 3),
      cents: m.cents,
    })),
    floorCents: data.baseFloorCents,
    atFloor: monthsAtFloor(months, data.baseFloorCents),
  };
}
