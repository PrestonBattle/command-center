"use client";

import { Button, SegmentedControl, TextInput } from "@mantine/core";
import { MoneyInput } from "@/global/components/inputs";
import { Callout, FieldGrid, FormActions } from "@/global/components/layout";
import type { ActionResult } from "@/global/lib/action-result";
import { usePurchaseForm } from "../_hooks/use-purchase-form";
import type { PurchaseFormValues } from "../_lib/purchase-schema";
import { spreadOptions } from "../_lib/purchase-text";
import { ChoiceField } from "./choice-field";
import { FinanceFields } from "./finance-fields";

type PurchaseFormProps = {
  initialValues: PurchaseFormValues;
  action: (values: PurchaseFormValues) => Promise<ActionResult>;
  submitLabel: string;
  onDone: () => void;
};

/** Add or edit a purchase: what, how much, when, and either which months it counts in or how it's financed. */
export function PurchaseForm({ initialValues, action, submitLabel, onDone }: PurchaseFormProps) {
  const { form, onSubmit, pending, formError, values, hasDate, summary, payoffMonths, setDate, setSpread } = usePurchaseForm(initialValues, action, onDone);
  const financed = values.plan === "financed";

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <SegmentedControl
        aria-label="Personal or business"
        className="self-start"
        radius="xl"
        value={values.scope}
        onChange={(v) => form.setFieldValue("scope", v as PurchaseFormValues["scope"])}
        data={[
          { value: "personal", label: "Personal" },
          { value: "business", label: "Business" },
        ]}
      />
      <TextInput label="What did you buy?" placeholder="e.g. Laptop" withAsterisk data-autofocus key={form.key("label")} {...form.getInputProps("label")} />
      <FieldGrid cols={2}>
        <MoneyInput label="Price" withAsterisk key={form.key("amount")} {...form.getInputProps("amount")} />
        <TextInput
          label={financed ? "First payment" : "Bought on"}
          type="date"
          withAsterisk
          key={form.key("starts_on")}
          {...form.getInputProps("starts_on")}
          onChange={(e) => setDate(e.currentTarget.value)}
        />
      </FieldGrid>
      <ChoiceField
        label="How are you paying?"
        value={values.plan}
        onChange={(plan) => form.setFieldValue("plan", plan)}
        options={[
          { value: "full", label: "Paid in full" },
          { value: "financed", label: "Financed" },
        ]}
      />
      {financed && <FinanceFields form={form} payoffMonths={payoffMonths} />}
      {!financed && hasDate && (
        <ChoiceField label="Count it toward" value={values.spread} onChange={setSpread} options={spreadOptions(values.starts_on)} />
      )}
      <p aria-live="polite" className="min-h-5 text-sm text-[var(--text-muted)]">{summary}</p>
      {formError && <Callout tone="bad" role="alert" title={formError} />}
      <FormActions submitLabel={submitLabel} pending={pending} back={<Button variant="subtle" color="ink" onClick={onDone}>Cancel</Button>} />
    </form>
  );
}
