import "server-only";

import { revenueByClient } from "@/global/lib/billing";
import { sumExpenses } from "@/global/lib/floor";
import { toFloorFormValues } from "@/global/lib/floor-form";
import { purchaseCentsInMonth, purchaseCosts, purchaseState } from "@/global/lib/purchases";
import type { FloorFormValues } from "@/global/lib/schemas/floor";
import type { PurchaseRow } from "@/global/types/supabase/types";
import { describePurchase } from "../_lib/purchase-text";
import { loadBusiness } from "../../_lib/load-business";

/** One purchase, with what it comes to this month and how that works, in words. */
export type PurchaseView = {
  row: PurchaseRow;
  state: ReturnType<typeof purchaseState>;
  thisMonthCents: number;
  summary: string;
};

type ClientRevenue = { id: string; name: string; monthlyCents: number };

/**
 * Everything Life vest shows. Plain data: the What if panel and the floor
 * form are client sections, so this goes to the browser.
 */
export type LifeVestView = {
  coverage: {
    revenueCents: number;
    floorCents: number;
    revenueIsEstimate: boolean;
    biggestClient: ClientRevenue | null;
  };
  whatIf: {
    clients: ClientRevenue[];
    revenueCents: number;
    personalCents: number;
    businessCents: number;
    taxRate: number;
  };
  /** The saved costs and tax rate, as the floor form's starting values. */
  floorValues: FloorFormValues;
  /** What purchases add this month, so the costs form shows the same floor as everywhere else. */
  oneTime: { personalCents: number; businessCents: number };
  /** Newest first. */
  purchases: PurchaseView[];
  /** Today in the org's timezone: the default date for a new purchase. */
  today: string;
};

/** Revenue, the floor and the saved costs, shaped for the coverage bar and the three tabs. */
export async function getLifeVestView(): Promise<LifeVestView> {
  const data = await loadBusiness();
  const clients = revenueByClient(data.clients, data.services, data.today);
  const { personalCents, businessCents } = sumExpenses(data.costs);

  return {
    coverage: {
      revenueCents: data.revenueCents,
      floorCents: data.floorCents,
      revenueIsEstimate: data.revenueIsEstimate,
      biggestClient: clients[0] ?? null,
    },
    whatIf: {
      clients,
      revenueCents: data.revenueCents,
      personalCents,
      businessCents,
      taxRate: data.org.tax_reserve_rate,
    },
    floorValues: toFloorFormValues(data.expenses, data.org),
    oneTime: sumExpenses(purchaseCosts(data.purchases, data.thisMonth)),
    purchases: [...data.purchases]
      .sort((a, b) => b.starts_on.localeCompare(a.starts_on))
      .map((row) => ({
        row,
        state: purchaseState(row, data.thisMonth),
        thisMonthCents: purchaseCentsInMonth(row, data.thisMonth),
        summary: describePurchase(row),
      })),
    today: data.today,
  };
}
