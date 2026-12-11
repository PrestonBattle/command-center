import type { UseFormReturnType } from "@mantine/form";
import { FormSection } from "@/global/components/layout";
import type { ExpenseCategory } from "@/global/lib/expense-categories";
import { formatCents } from "@/global/lib/money";
import type { FloorFormValues } from "@/global/lib/schemas/floor";
import { CategoryInputs } from "./category-inputs";

type ExpenseFieldsProps = {
  title: string;
  categories: readonly ExpenseCategory[];
  totalCents: number;
  form: UseFormReturnType<FloorFormValues>;
};

/** One section of expense inputs (Personal or Business) with its running total. */
export function ExpenseFields({ title, categories, totalCents, form }: ExpenseFieldsProps) {
  return (
    <FormSection title={title} aside={`${formatCents(totalCents)}/mo`}>
      <CategoryInputs categories={categories} form={form} />
    </FormSection>
  );
}
