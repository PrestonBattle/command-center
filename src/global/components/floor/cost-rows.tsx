import type { UseFormReturnType } from "@mantine/form";
import { MoneyInput } from "@/global/components/inputs";
import type { ExpenseCategory } from "@/global/lib/expense-categories";
import type { FloorFormValues } from "@/global/lib/schemas/floor";

type CostRowsProps = {
  categories: readonly ExpenseCategory[];
  form: UseFormReturnType<FloorFormValues>;
};

/**
 * Preset categories as a list: name and hint on the left, amount on the
 * right. Easier to scan than a grid, because every amount sits in one
 * column whatever the length of the hint beside it.
 */
export function CostRows({ categories, form }: CostRowsProps) {
  return (
    <ul className="flex flex-col divide-y divide-[var(--divider)]">
      {categories.map((c) => {
        const id = `cost-${c.key}`;
        return (
          <li key={c.key} className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_10rem] sm:items-center sm:gap-6">
            <div className="flex flex-col">
              <label htmlFor={id} className="font-semibold">{c.label}</label>
              <span id={`${id}-hint`} className="text-sm text-[var(--text-muted)]">{c.hint}</span>
            </div>
            <MoneyInput
              id={id}
              aria-describedby={`${id}-hint`}
              key={form.key(`expenses.${c.key}`)}
              {...form.getInputProps(`expenses.${c.key}`)}
            />
          </li>
        );
      })}
    </ul>
  );
}
