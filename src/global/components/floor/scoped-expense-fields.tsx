import { SegmentedControl } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { BUSINESS_CATEGORIES, PERSONAL_CATEGORIES } from "@/global/lib/expense-categories";
import type { FloorBreakdown } from "@/global/lib/floor";
import { formatCents } from "@/global/lib/money";
import type { FloorFormValues } from "@/global/lib/schemas/floor";
import type { ExpenseScope } from "@/global/types/supabase/types";
import { CostRows } from "./cost-rows";
import { CustomCostRows } from "./custom-cost-rows";

type ScopedExpenseFieldsProps = {
  scope: ExpenseScope;
  onScopeChange: (scope: ExpenseScope) => void;
  breakdown: FloorBreakdown;
  form: UseFormReturnType<FloorFormValues>;
};

/**
 * Personal and business costs, one at a time, with that side's total. Both
 * live in the same form, so switching never loses what was typed and one
 * Save covers both. No heading: the switch says which side this is, and the
 * region's label says it to screen readers.
 */
export function ScopedExpenseFields({ scope, onScopeChange, breakdown, form }: ScopedExpenseFieldsProps) {
  const personal = scope === "personal";

  return (
    <div role="group" aria-label={personal ? "Personal costs" : "Business costs"} className="flex flex-col gap-3">
      {/* Pulled into the panel's padding, so the switch sits in its corner. */}
      <div className="-ml-2 -mt-2 flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl
          aria-label="Which costs to show"
          size="md"
          radius="xl"
          transitionDuration={260}
          value={scope}
          onChange={(v) => onScopeChange(v as ExpenseScope)}
          data={[
            { value: "personal", label: "Personal" },
            { value: "business", label: "Business" },
          ]}
        />
        <span className="font-semibold tabular-nums">
          {formatCents(personal ? breakdown.personalCents : breakdown.businessCents)}
          {/* Dropped on phones, where it would push the total onto its own line. */}
          <span className="hidden sm:inline">/mo</span>
        </span>
      </div>
      <CostRows categories={personal ? PERSONAL_CATEGORIES : BUSINESS_CATEGORIES} form={form} />
      <CustomCostRows key={scope} scope={scope} form={form} />
    </div>
  );
}
