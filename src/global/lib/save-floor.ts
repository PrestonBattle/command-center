import "server-only";

import type { DataLayer } from "@/global/data";
import { planCustomCostSync } from "@/global/lib/custom-costs";
import { EXPENSE_CATEGORIES } from "@/global/lib/expense-categories";
import type { Floor } from "@/global/lib/schemas/floor";

/**
 * Writes a validated floor form: one expense row per category (zeros
 * included, so saving again overwrites cleanly), plus the org's tax rate and
 * revenue estimate. Shared by onboarding step 2 and the Life vest page.
 * Custom costs are synced only when the form sent the list (Life vest), so
 * an onboarding save never deletes them.
 * Throws DbError; call it inside attempt().
 */
export async function saveFloorData(
  dl: DataLayer,
  floor: Floor,
  extra: { onboarding_step?: number } = {},
): Promise<void> {
  await dl.expenses.upsert(
    EXPENSE_CATEGORIES.map((c) => ({
      scope: c.scope,
      category: c.key,
      label: c.label,
      amount_cents: floor.expenses[c.key],
    })),
    "org_id,category",
  );
  if (floor.custom) await syncCustomCosts(dl, floor.custom);
  await dl.org.update({
    tax_reserve_rate: floor.tax_rate,
    estimated_revenue_cents: floor.estimated_revenue ?? null,
    ...extra,
  });
}

/** Inserts, updates and removes custom (no-category) expense rows to match the form. */
async function syncCustomCosts(dl: DataLayer, custom: NonNullable<Floor["custom"]>): Promise<void> {
  const savedIds = (await dl.expenses.list()).filter((e) => e.category === null).map((e) => e.id);
  const plan = planCustomCostSync(savedIds, custom);
  if (plan.remove.length) await dl.expenses.remove(plan.remove);
  for (const { id, ...changes } of plan.update) await dl.expenses.update(id, changes);
  if (plan.insert.length) await dl.expenses.insertMany(plan.insert.map((row) => ({ ...row, category: null })));
}
