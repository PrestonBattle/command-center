import { Chip, NumberInput } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { useId } from "react";
import { TERM_OPTIONS, type PurchaseFormValues, type TermChoice } from "../_lib/purchase-schema";

type TermFieldProps = {
  form: UseFormReturnType<PurchaseFormValues>;
  payoffMonths: number;
};

/**
 * When financing stops counting: a common length in one tap, any other
 * number of months, or no set end. It can be marked paid off early either way.
 */
export function TermField({ form, payoffMonths }: TermFieldProps) {
  const id = useId();
  const { term } = form.getValues();

  return (
    <div className="flex flex-col gap-2">
      <span id={id} className="text-sm font-semibold">When does it end?</span>
      {payoffMonths > 0 && (
        <p className="text-sm text-[var(--text-muted)]">
          Those payments cover the price in about {payoffMonths} {payoffMonths === 1 ? "month" : "months"}, before any interest.
        </p>
      )}
      <Chip.Group value={term} onChange={(v) => form.setFieldValue("term", v as TermChoice)}>
        <div role="radiogroup" aria-labelledby={id} className="flex flex-wrap gap-2">
          {TERM_OPTIONS.map((o) => (
            <Chip key={o.value} value={o.value}>{o.label}</Chip>
          ))}
        </div>
      </Chip.Group>
      {term === "other" && (
        <NumberInput
          label="How many months?"
          placeholder="e.g. 18"
          min={1}
          allowDecimal={false}
          allowNegative={false}
          clampBehavior="none"
          hideControls
          inputMode="numeric"
          key={form.key("term_other")}
          {...form.getInputProps("term_other")}
        />
      )}
      {term !== "open" && <p className="text-sm text-[var(--text-muted)]">You can mark it paid off early at any time.</p>}
    </div>
  );
}
