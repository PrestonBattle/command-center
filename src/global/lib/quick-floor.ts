import { EXPENSE_CATEGORIES, type ExpenseCategoryKey } from "@/global/lib/expense-categories";
import type { FloorFormValues } from "@/global/lib/schemas/floor";
import type { ExpenseScope } from "@/global/types/supabase/types";

/*
 * The quick floor in onboarding: one rough monthly total per scope instead
 * of nine fields. The total is simply the scope's "Other" category, so it
 * saves, previews and reloads through the normal floor form with no special
 * mapping, and opening the breakdown can never count it twice.
 */

/** The category a quick total is stored in, per scope. */
export const QUICK_TOTAL_KEY = {
  personal: "other_personal",
  business: "other_business",
} as const satisfies Record<ExpenseScope, ExpenseCategoryKey>;

function isFilled(value: number | string | undefined): boolean {
  if (value === undefined || value === "") return false;
  const n = typeof value === "number" ? value : Number(String(value).replace(/[$,\s]/g, ""));
  return Number.isFinite(n) && n > 0;
}

/**
 * True when anything other than the quick total is filled in for a scope,
 * e.g. someone who came back to onboarding after entering a breakdown. The
 * breakdown then opens straight away, so no saved amount is hidden.
 */
export function hasBreakdown(expenses: FloorFormValues["expenses"], scope: ExpenseScope): boolean {
  return EXPENSE_CATEGORIES.some(
    (c) => c.scope === scope && c.key !== QUICK_TOTAL_KEY[scope] && isFilled(expenses[c.key]),
  );
}
