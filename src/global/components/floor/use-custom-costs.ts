"use client";

import type { UseFormReturnType } from "@mantine/form";
import type { ExpenseScope } from "@/global/types/supabase/types";
import { MAX_CUSTOM_COSTS, type FloorFormValues } from "@/global/lib/schemas/floor";

/**
 * Custom costs for one section (Personal or Business). They share one list
 * in the form, so each row keeps its index in that list for field paths.
 */
export function useCustomCosts(form: UseFormReturnType<FloorFormValues>, scope: ExpenseScope) {
  const all = form.getValues().custom ?? [];
  const rows = all.map((cost, index) => ({ cost, index })).filter((r) => r.cost.scope === scope);

  function add() {
    const index = all.length;
    form.insertListItem("custom", { scope, label: "", amount: "" });
    // Put the cursor in the new name field, so adding is one click.
    requestAnimationFrame(() => document.getElementById(`custom-${index}-label`)?.focus());
  }

  return {
    rows,
    add,
    remove: (index: number) => form.removeListItem("custom", index),
    canAdd: all.length < MAX_CUSTOM_COSTS,
  };
}
