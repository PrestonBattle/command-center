import { Select } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { MoneyInput } from "@/global/components/inputs";
import { FieldGrid } from "@/global/components/layout";
import type { PurchaseFormValues } from "../_lib/purchase-schema";
import { TermField } from "./term-field";

type FinanceFieldsProps = {
  form: UseFormReturnType<PurchaseFormValues>;
  /** Months of payments the price takes, or 0 if that can't be worked out yet. */
  payoffMonths: number;
};

/** How a financed purchase is paid: each payment, how often, and when it ends. */
export function FinanceFields({ form, payoffMonths }: FinanceFieldsProps) {
  return (
    <>
      <FieldGrid cols={2}>
        <MoneyInput label="Each payment" withAsterisk key={form.key("payment")} {...form.getInputProps("payment")} />
        <Select
          label="How often"
          allowDeselect={false}
          data={[
            { value: "monthly", label: "Every month" },
            { value: "biweekly", label: "Every 2 weeks" },
          ]}
          key={form.key("frequency")}
          {...form.getInputProps("frequency")}
        />
      </FieldGrid>
      <TermField form={form} payoffMonths={payoffMonths} />
    </>
  );
}
