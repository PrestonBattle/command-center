"use client";

import { NumberInput, Switch } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { IntervalSelect, MoneyInput } from "@/global/components/inputs";
import { InfoTip } from "@/global/components/info-tip";
import { FieldGrid } from "@/global/components/layout";
import type { NewClientFormValues } from "../_lib/new-client-schema";

/**
 * The optional retainer part of "Add a client": a switch, and when it's on
 * the amount, how often and the day they pay. Takes the form from its parent
 * so the one form owns validation and submit.
 */
export function RetainerFields({ form }: { form: UseFormReturnType<NewClientFormValues> }) {
  const on = form.getValues().retainer;
  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-[var(--surface-inset)] p-4">
      <div className="flex items-center gap-2">
        <Switch label="Add a retainer" {...form.getInputProps("retainer", { type: "checkbox" })} />
        <InfoTip label="About retainers">
          A retainer is a regular amount a client pays you on a schedule, like a monthly fee for ongoing work. It can cover your ongoing costs. Leave it off for one-off projects. You can add services to a client any time.
        </InfoTip>
      </div>
      {on && (
        <>
          <FieldGrid cols={2}>
            <MoneyInput label="They pay" withAsterisk key={form.key("amount")} {...form.getInputProps("amount")} />
            <IntervalSelect label="How often" key={form.key("interval_months")} {...form.getInputProps("interval_months")} />
          </FieldGrid>
          <NumberInput
            label="They pay on the (day of the month)"
            description="Leave blank if they've already paid today and you want to bill from now."
            min={1}
            max={31}
            allowDecimal={false}
            allowNegative={false}
            hideControls
            placeholder="e.g. 5"
            inputMode="numeric"
            key={form.key("billing_day")}
            {...form.getInputProps("billing_day")}
          />
        </>
      )}
    </div>
  );
}
