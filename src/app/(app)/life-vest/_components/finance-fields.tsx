import { Select } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { MoneyInput } from "@/global/components/inputs";
import { FieldGrid } from "@/global/components/layout";
import type { PurchaseFormValues } from "../_lib/purchase-schema";

/** How a financed purchase is paid: each payment, and how often. */
export function FinanceFields({ form }: { form: UseFormReturnType<PurchaseFormValues> }) {
  return (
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
  );
}
