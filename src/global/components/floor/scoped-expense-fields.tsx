import { SegmentedControl } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { BUSINESS_CATEGORIES, PERSONAL_CATEGORIES } from "@/global/lib/expense-categories";
import type { FloorBreakdown } from "@/global/lib/floor";
import type { FloorFormValues } from "@/global/lib/schemas/floor";
import type { ExpenseScope } from "@/global/types/supabase/types";
import { ExpenseFields } from "./expense-fields";

type ScopedExpenseFieldsProps = {
  scope: ExpenseScope;
  onScopeChange: (scope: ExpenseScope) => void;
  breakdown: FloorBreakdown;
  form: UseFormReturnType<FloorFormValues>;
};

/**
 * Personal and business costs, one at a time. Both live in the same form, so
 * switching never loses what was typed and one Save covers both.
 */
export function ScopedExpenseFields({ scope, onScopeChange, breakdown, form }: ScopedExpenseFieldsProps) {
  return (
    <div className="flex flex-col gap-6">
      <SegmentedControl
        aria-label="Which costs to show"
        size="md"
        radius="xl"
        className="self-start"
        value={scope}
        onChange={(v) => onScopeChange(v as ExpenseScope)}
        data={[
          { value: "personal", label: "Personal" },
          { value: "business", label: "Business" },
        ]}
      />
      {scope === "personal" ? (
        <ExpenseFields key="personal" title="Personal costs" scope="personal" categories={PERSONAL_CATEGORIES} totalCents={breakdown.personalCents} form={form} />
      ) : (
        <ExpenseFields key="business" title="Business costs" scope="business" categories={BUSINESS_CATEGORIES} totalCents={breakdown.businessCents} form={form} />
      )}
    </div>
  );
}
