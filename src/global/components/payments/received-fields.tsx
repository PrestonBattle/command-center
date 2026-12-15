import { TextInput } from "@mantine/core";
import type { UseFormReturnType } from "@mantine/form";
import { MoneyInput } from "@/global/components/inputs";
import { FieldGrid } from "@/global/components/layout";

type ReceivedFieldsProps<V extends { amount: number | string; paid_on: string }> = {
  form: UseFormReturnType<V>;
};

/** Amount and date paid: the two fields every hand-recorded payment asks for. */
export function ReceivedFields<V extends { amount: number | string; paid_on: string }>({ form }: ReceivedFieldsProps<V>) {
  return (
    <FieldGrid cols={2}>
      <MoneyInput label="Amount" withAsterisk data-autofocus key={form.key("amount")} {...form.getInputProps("amount")} />
      <TextInput label="Paid on" type="date" withAsterisk key={form.key("paid_on")} {...form.getInputProps("paid_on")} />
    </FieldGrid>
  );
}
