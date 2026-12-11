"use client";

import { Button } from "@mantine/core";
import { IntervalSelect, MoneyInput } from "@/global/components/inputs";
import { Callout, FieldGrid, FormActions } from "@/global/components/layout";
import { useActionForm } from "@/global/hooks/use-action-form";
import { updateService } from "../../actions";
import { serviceChangeSchema, type ServiceChangeFormValues } from "../../_lib/schemas";

type Props = {
  initialValues: ServiceChangeFormValues;
  /** Called after a successful save, and by Cancel. */
  onDone: () => void;
};

/** A service's amount and interval. The name and start date aren't editable here. */
export function EditServiceForm({ initialValues, onDone }: Props) {
  const { form, onSubmit, pending, formError } = useActionForm<ServiceChangeFormValues>({
    schema: serviceChangeSchema,
    action: updateService,
    initialValues,
    onSuccess: onDone,
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <FieldGrid cols={2}>
        <MoneyInput label="Amount" withAsterisk data-autofocus key={form.key("amount")} {...form.getInputProps("amount")} />
        <IntervalSelect label="How often" key={form.key("interval_months")} {...form.getInputProps("interval_months")} />
      </FieldGrid>
      <Callout title="Past payments keep their amounts">
        If payments are already recorded, the new amount starts next month and this month stays as it is.
      </Callout>
      {formError && <Callout tone="bad" role="alert" title={formError} />}
      <FormActions submitLabel="Save service" pending={pending} back={<Button variant="subtle" color="ink" onClick={onDone}>Cancel</Button>} />
    </form>
  );
}
