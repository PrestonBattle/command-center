"use client";

import { useState } from "react";
import { scopeToFix } from "@/global/lib/cost-scope";
import type { FloorFormValues } from "@/global/lib/schemas/floor";
import type { ExpenseScope } from "@/global/types/supabase/types";

/** Which costs are on screen, Personal or Business, and moving to the other when a failed save needs it. */
export function useCostScope() {
  const [scope, setScope] = useState<ExpenseScope>("personal");

  return {
    scope,
    setScope,
    showErrors: (errors: Record<string, unknown>, values: FloorFormValues) =>
      setScope((current) => scopeToFix(Object.keys(errors), values.custom, current)),
  };
}
