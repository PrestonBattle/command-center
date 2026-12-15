import type { UseFormReturnType } from "@mantine/form";
import { FormSection } from "@/global/components/layout";
import type { ExpenseCategory } from "@/global/lib/expense-categories";
import { formatCents } from "@/global/lib/money";
import type { FloorFormValues } from "@/global/lib/schemas/floor";
import type { ExpenseScope } from "@/global/types/supabase/types";
import { CostRows } from "./cost-rows";
import { CustomCostRows } from "./custom-cost-rows";

type ExpenseFieldsProps = {
  title: string;
  scope: ExpenseScope;
  categories: readonly ExpenseCategory[];
  totalCents: number;
  form: UseFormReturnType<FloorFormValues>;
};

/** One section of costs (Personal or Business): presets, custom costs and the running total. */
export function ExpenseFields({ title, scope, categories, totalCents, form }: ExpenseFieldsProps) {
  return (
    <FormSection title={title} aside={`${formatCents(totalCents)}/mo`}>
      <CostRows categories={categories} form={form} />
      <CustomCostRows scope={scope} form={form} />
    </FormSection>
  );
}
