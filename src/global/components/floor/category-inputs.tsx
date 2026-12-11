import type { UseFormReturnType } from "@mantine/form";
import { FieldGrid } from "@/global/components/layout";
import { MoneyInput } from "@/global/components/inputs";
import type { ExpenseCategory } from "@/global/lib/expense-categories";
import type { FloorFormValues } from "@/global/lib/schemas/floor";

type CategoryInputsProps = {
  categories: readonly ExpenseCategory[];
  form: UseFormReturnType<FloorFormValues>;
  /** Replaces one category's hint, e.g. to say the quick total landed there. */
  hintOverride?: { key: string; hint: string };
};

/** One money input per expense category, three to a row. */
export function CategoryInputs({ categories, form, hintOverride }: CategoryInputsProps) {
  return (
    <FieldGrid cols={3}>
      {categories.map((c) => (
        <MoneyInput
          key={form.key(`expenses.${c.key}`)}
          label={c.label}
          description={hintOverride?.key === c.key ? hintOverride.hint : c.hint}
          {...form.getInputProps(`expenses.${c.key}`)}
        />
      ))}
    </FieldGrid>
  );
}
