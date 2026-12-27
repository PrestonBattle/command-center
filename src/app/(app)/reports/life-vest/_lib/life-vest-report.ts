import { EXPENSE_CATEGORIES } from "@/global/lib/expense-categories";
import { floorBreakdown, sumExpenses, type FloorBreakdown } from "@/global/lib/floor";
import type { ExpenseRow } from "@/global/types/supabase/types";
import { coveragePercent } from "../../../life-vest/_lib/coverage";
import { applyWhatIf } from "../../../life-vest/_lib/what-if";

/** Average days in a month, the same figure the floor summary uses for "a day". */
const DAYS_PER_MONTH = 30.4;

/** One cost line in the report. */
export type CostLine = { label: string; monthlyCents: number };

/** A client's share of recurring revenue. */
export type ClientShare = { name: string; monthlyCents: number; sharePercent: number };

/** Everything the Life vest report shows, in cents (rates as whole percents). */
export type LifeVestReport = {
  floor: FloorBreakdown;
  taxPercent: number;
  perDayCents: number;
  coverage: { revenueCents: number; percent: number; gapCents: number; isEstimate: boolean };
  topClients: ClientShare[];
  /** Coverage if the biggest client left; null with fewer than two clients. */
  withoutBiggest: { name: string; revenueCents: number; percent: number; gapCents: number } | null;
  personal: CostLine[];
  business: CostLine[];
};

type Input = {
  expenses: Pick<ExpenseRow, "scope" | "category" | "label" | "amount_cents">[];
  taxRate: number;
  revenueCents: number;
  revenueIsEstimate: boolean;
  /** Biggest first, as revenueByClient returns them. */
  clients: { name: string; monthlyCents: number }[];
};

const CATEGORY_ORDER = new Map<string, number>(EXPENSE_CATEGORIES.map((c, i) => [c.key, i]));

/** Non-zero costs for one scope: presets in their usual order, then custom costs by name. */
function costLines(expenses: Input["expenses"], scope: "personal" | "business"): CostLine[] {
  const order = (e: Input["expenses"][number]) => CATEGORY_ORDER.get(e.category ?? "") ?? Number.MAX_SAFE_INTEGER;
  return expenses
    .filter((e) => e.scope === scope && e.amount_cents > 0)
    .sort((a, b) => order(a) - order(b) || a.label.localeCompare(b.label))
    .map((e) => ({ label: e.label, monthlyCents: e.amount_cents }));
}

/**
 * Shapes saved costs and revenue into the report. Reads the floor helpers
 * only (floorBreakdown, the what-if), so the report can't disagree with
 * the Life vest page.
 */
export function buildLifeVestReport({ expenses, taxRate, revenueCents, revenueIsEstimate, clients }: Input): LifeVestReport {
  const { personalCents, businessCents } = sumExpenses(expenses);
  const floor = floorBreakdown({ personalCents, businessCents, taxRate });
  const total = clients.reduce((t, c) => t + c.monthlyCents, 0);
  const biggest = clients[0];
  const lost =
    biggest && clients.length > 1
      ? applyWhatIf({ revenueCents, personalCents, businessCents, taxRate, lostCents: biggest.monthlyCents, gainedCents: 0, personalChangeCents: 0 })
      : null;

  return {
    floor,
    taxPercent: Math.round(taxRate * 1000) / 10,
    perDayCents: Math.round(floor.floorCents / DAYS_PER_MONTH),
    coverage: {
      revenueCents,
      percent: coveragePercent(revenueCents, floor.floorCents),
      gapCents: revenueCents - floor.floorCents,
      isEstimate: revenueIsEstimate,
    },
    topClients: clients.slice(0, 3).map((c) => ({
      name: c.name,
      monthlyCents: c.monthlyCents,
      sharePercent: total ? Math.round((c.monthlyCents / total) * 100) : 0,
    })),
    withoutBiggest:
      biggest && lost
        ? { name: biggest.name, revenueCents: lost.revenueCents, percent: coveragePercent(lost.revenueCents, lost.floorCents), gapCents: lost.gapCents }
        : null,
    personal: costLines(expenses, "personal"),
    business: costLines(expenses, "business"),
  };
}
