import "server-only";

import { revenueByClient } from "@/global/lib/billing";
import { loadBusiness } from "../../../_lib/load-business";
import { buildLifeVestReport, type LifeVestReport } from "../_lib/life-vest-report";

/** The Life vest report as of today: same data as the Life vest page. */
export async function getLifeVestReport(): Promise<LifeVestReport> {
  const data = await loadBusiness();
  return buildLifeVestReport({
    expenses: data.expenses,
    taxRate: data.org.tax_reserve_rate,
    revenueCents: data.revenueCents,
    revenueIsEstimate: data.revenueIsEstimate,
    clients: revenueByClient(data.clients, data.services, data.today),
  });
}
