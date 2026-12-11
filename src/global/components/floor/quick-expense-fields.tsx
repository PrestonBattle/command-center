"use client";

import { useId } from "react";
import type { UseFormReturnType } from "@mantine/form";
import { Button } from "@mantine/core";
import { IconListDetails } from "@tabler/icons-react";
import { FormSection } from "@/global/components/layout";
import { MoneyInput } from "@/global/components/inputs";
import type { ExpenseCategory } from "@/global/lib/expense-categories";
import { formatCents } from "@/global/lib/money";
import { hasBreakdown, QUICK_TOTAL_KEY } from "@/global/lib/quick-floor";
import type { FloorFormValues } from "@/global/lib/schemas/floor";
import type { ExpenseScope } from "@/global/types/supabase/types";
import { CategoryInputs } from "./category-inputs";
import { useExpenseBreakdown } from "./use-expense-breakdown";

type QuickExpenseFieldsProps = {
  title: string;
  scope: ExpenseScope;
  /** The one question asked instead of the categories. */
  question: string;
  hint: string;
  categories: readonly ExpenseCategory[];
  totalCents: number;
  form: UseFormReturnType<FloorFormValues>;
};

/**
 * Onboarding's version of an expense section: one rough monthly total, with
 * "Break it down" for anyone who wants the categories now. The total is the
 * scope's "Other" category (see quick-floor.ts), so after opening the
 * breakdown it stays in Other and nothing is counted twice.
 */
export function QuickExpenseFields({ title, scope, question, hint, categories, totalCents, form }: QuickExpenseFieldsProps) {
  const quickKey = QUICK_TOTAL_KEY[scope];
  const { open, regionRef, openBreakdown } = useExpenseBreakdown(hasBreakdown(form.getValues().expenses, scope));
  const regionId = useId();

  return (
    <FormSection title={title} aside={`${formatCents(totalCents)}/mo`}>
      <div id={regionId} ref={regionRef} className="flex flex-col gap-3">
        {open ? (
          <CategoryInputs
            categories={categories}
            form={form}
            hintOverride={{ key: quickKey, hint: "Your rough total starts here. Lower it as you fill in the rest." }}
          />
        ) : (
          <>
            <MoneyInput
              key={form.key(`expenses.${quickKey}`)}
              label={question}
              description={hint}
              {...form.getInputProps(`expenses.${quickKey}`)}
            />
            <Button
              variant="subtle"
              color="ink"
              className="self-start"
              leftSection={<IconListDetails size={18} aria-hidden />}
              aria-expanded={false}
              aria-controls={regionId}
              onClick={openBreakdown}
            >
              Break it down
            </Button>
          </>
        )}
      </div>
    </FormSection>
  );
}
