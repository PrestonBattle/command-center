"use client";

import { Button, Modal } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { centsToDollars } from "@/global/lib/money";
import type { ClientServiceRow } from "@/global/types/supabase/types";
import { EditServiceForm } from "./edit-service-form";

type Props = { clientId: string; service: Pick<ClientServiceRow, "id" | "name" | "amount_cents" | "interval_months"> };

/**
 * "Edit" on a service and its dialog. The form only mounts while open, so
 * it always starts from the saved amount and interval.
 */
export function EditServiceButton({ clientId, service }: Props) {
  const [opened, { open, close }] = useDisclosure(false);
  return (
    <>
      <Button variant="light" color="ink" size="compact-sm" onClick={open} aria-label={`Edit ${service.name}`}>
        Edit
      </Button>
      <Modal opened={opened} onClose={close} title={`Edit ${service.name}`} centered>
        <EditServiceForm
          onDone={close}
          initialValues={{
            clientId,
            serviceId: service.id,
            amount: centsToDollars(service.amount_cents),
            interval_months: String(service.interval_months),
          }}
        />
      </Modal>
    </>
  );
}
