"use client";

import { ActionIcon, Button, TextInput } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { IconPlus, IconTrash } from "@tabler/icons-react";
import { MoneyInput } from "@/global/components/inputs";
import type { FloorFormValues } from "@/global/lib/schemas/floor";
import type { ExpenseScope } from "@/global/types/supabase/types";
import { useCustomCosts } from "./use-custom-costs";

type CustomCostRowsProps = {
  scope: ExpenseScope;
  form: UseFormReturnType<FloorFormValues>;
};

/** Costs the person names themselves, under the presets, with Add and Remove. */
export function CustomCostRows({ scope, form }: CustomCostRowsProps) {
  const { rows, add, remove, canAdd } = useCustomCosts(form, scope);

  return (
    <div className="flex flex-col gap-3">
      {rows.length > 0 && (
        <ul className="flex flex-col gap-3">
          {rows.map(({ cost, index }) => (
            <li key={form.key(`custom.${index}`)} className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_auto]">
              <TextInput
                id={`custom-${index}-label`}
                label="Cost name"
                placeholder="e.g. Car insurance"
                className="col-span-2 sm:col-span-1"
                key={form.key(`custom.${index}.label`)}
                {...form.getInputProps(`custom.${index}.label`)}
              />
              <MoneyInput label="Monthly amount" key={form.key(`custom.${index}.amount`)} {...form.getInputProps(`custom.${index}.amount`)} />
              <ActionIcon
                variant="subtle"
                color="ink"
                size={44}
                aria-label={`Remove ${cost.label.trim() || "this cost"}`}
                onClick={() => remove(index)}
              >
                <IconTrash size={18} aria-hidden />
              </ActionIcon>
            </li>
          ))}
        </ul>
      )}
      {canAdd && (
        <Button variant="light" color="ink" className="self-start" leftSection={<IconPlus size={16} aria-hidden />} onClick={add}>
          Add a cost
        </Button>
      )}
    </div>
  );
}
