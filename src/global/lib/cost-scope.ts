import { EXPENSE_CATEGORIES } from "@/global/lib/expense-categories";
import type { FloorFormValues } from "@/global/lib/schemas/floor";
import type { ExpenseScope } from "@/global/types/supabase/types";

/** Personal or Business for a floor form field path, or null for the shared ones (tax, revenue). */
function scopeOfField(path: string, custom: FloorFormValues["custom"]): ExpenseScope | null {
  const [group, key] = path.split(".");
  if (group === "expenses") return EXPENSE_CATEGORIES.find((c) => c.key === key)?.scope ?? null;
  if (group === "custom") return custom?.[Number(key)]?.scope ?? null;
  return null;
}

/**
 * Which side of the costs to show after a failed save. Only one is on screen,
 * so an error on the other would be invisible: stay if there's something to
 * fix here (or nowhere), otherwise go to the side that has it.
 */
export function scopeToFix(errorPaths: string[], custom: FloorFormValues["custom"], current: ExpenseScope): ExpenseScope {
  const scopes = errorPaths.map((p) => scopeOfField(p, custom)).filter((s) => s !== null);
  return scopes.length === 0 || scopes.includes(current) ? current : scopes[0];
}
