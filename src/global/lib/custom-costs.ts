import type { ExpenseScope } from "@/global/types/supabase/types";

/** A custom cost after validation: cents, maybe already saved (`id`). */
export type CustomCost = { id?: string; scope: ExpenseScope; label: string; amount: number };

/** The writes that bring saved custom costs in line with the form. */
export type CustomCostSync = {
  insert: { scope: ExpenseScope; label: string; amount_cents: number }[];
  update: { id: string; scope: ExpenseScope; label: string; amount_cents: number }[];
  remove: string[];
};

/**
 * Compares the custom costs already saved with the ones submitted. New rows
 * (no id) are inserted, known ids updated, and saved rows missing from the
 * form removed. An id the org doesn't own is treated as new rather than
 * trusted, so a tampered form can't touch another row.
 */
export function planCustomCostSync(savedIds: string[], submitted: CustomCost[]): CustomCostSync {
  const saved = new Set(savedIds);
  const kept = new Set<string>();
  const plan: CustomCostSync = { insert: [], update: [], remove: [] };

  for (const c of submitted) {
    const row = { scope: c.scope, label: c.label, amount_cents: c.amount };
    if (c.id && saved.has(c.id) && !kept.has(c.id)) {
      kept.add(c.id);
      plan.update.push({ id: c.id, ...row });
    } else {
      plan.insert.push(row);
    }
  }
  plan.remove = savedIds.filter((id) => !kept.has(id));
  return plan;
}
