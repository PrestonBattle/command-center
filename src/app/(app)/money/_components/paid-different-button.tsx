"use client";

import { Button, Modal } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Callout, FormActions } from "@/global/components/layout";
import { ReceivedFields } from "@/global/components/payments";
import { useActionForm } from "@/global/hooks/use-action-form";
import type { ScheduledPayment } from "@/global/lib/billing";
import { centsToDollars, formatCents } from "@/global/lib/money";
import { customPaidSchema, type CustomPaidValues } from "@/global/lib/schemas/payment";
import { markPaidCustom } from "../actions";

/** "Other amount": marks an expected payment paid at its own amount and date (partial, late, discounted). */
export function PaidDifferentButton({ row, today }: { row: ScheduledPayment; today: string }) {
  const [opened, { open, close }] = useDisclosure(false);
  const initialValues: CustomPaidValues = {
    serviceId: row.serviceId,
    dueOn: row.dueOn,
    amount: centsToDollars(row.amountCents),
    paid_on: today,
  };
  const { form, onSubmit, pending, formError } = useActionForm<CustomPaidValues>({
    schema: customPaidSchema,
    action: markPaidCustom,
    initialValues,
    onSuccess: close,
  });

  return (
    <>
      <Button variant="subtle" color="ink" size="compact-sm" onClick={open} aria-label={`Mark ${row.clientName}, ${row.serviceName} paid with a different amount or date`}>
        Other amount
      </Button>
      <Modal opened={opened} onClose={close} title="Paid a different amount" centered>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <p className="text-sm text-[var(--text-muted)]">
            {row.clientName}, {row.serviceName}: {formatCents(row.amountCents)} expected.
          </p>
          <ReceivedFields form={form} />
          {formError && <Callout tone="bad" role="alert" title={formError} />}
          <FormActions submitLabel="Mark paid" pending={pending} back={<Button variant="subtle" color="ink" onClick={close}>Cancel</Button>} />
        </form>
      </Modal>
    </>
  );
}
