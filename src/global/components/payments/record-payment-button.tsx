"use client";

import { Button, Modal, Select } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus } from "@tabler/icons-react";
import { Callout, FormActions } from "@/global/components/layout";
import { useActionForm } from "@/global/hooks/use-action-form";
import type { ActionResult } from "@/global/lib/action-result";
import { recordPaymentSchema, type RecordPaymentValues } from "@/global/lib/schemas/payment";
import { ReceivedFields } from "./received-fields";

type RecordPaymentButtonProps = {
  /** recordPayment on Money, recordClientPayment on a client's page. */
  action: (values: RecordPaymentValues) => Promise<ActionResult>;
  /** Today in the org's timezone: the default date paid. */
  today: string;
  /** On a client's page: that client, no picker. */
  clientId?: string;
  /** On Money: who it could be from. */
  clients?: { id: string; name: string }[];
};

/** "Record payment": a one-off payment with no service behind it (a project fee, a workshop). */
export function RecordPaymentButton({ action, today, clientId, clients = [] }: RecordPaymentButtonProps) {
  const [opened, { open, close }] = useDisclosure(false);
  const initialValues: RecordPaymentValues = { clientId: clientId ?? "", amount: "", paid_on: today };
  const { form, onSubmit, pending, formError } = useActionForm<RecordPaymentValues>({
    schema: recordPaymentSchema,
    action,
    initialValues,
    onSuccess: () => {
      form.reset();
      close();
    },
  });

  return (
    <>
      <Button variant="light" color="ink" leftSection={<IconPlus size={16} aria-hidden />} onClick={open}>
        Record payment
      </Button>
      <Modal opened={opened} onClose={close} title="Record a payment" centered>
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          <p className="text-sm text-[var(--text-muted)]">For money that isn&apos;t one of their regular services.</p>
          {!clientId && (
            <Select
              label="From"
              placeholder="Pick a client"
              searchable
              withAsterisk
              data={clients.map((c) => ({ value: c.id, label: c.name }))}
              nothingFoundMessage="No client by that name"
              key={form.key("clientId")}
              {...form.getInputProps("clientId")}
            />
          )}
          <ReceivedFields form={form} />
          {formError && <Callout tone="bad" role="alert" title={formError} />}
          <FormActions submitLabel="Save payment" pending={pending} back={<Button variant="subtle" color="ink" onClick={close}>Cancel</Button>} />
        </form>
      </Modal>
    </>
  );
}
