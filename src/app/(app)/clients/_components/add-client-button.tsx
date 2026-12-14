"use client";

import { Button, Modal } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus } from "@tabler/icons-react";
import { NewClientForm } from "../new/_components/new-client-form";

/**
 * The page's main action, in the header and again in the empty state. Opens
 * the add-client form in a dialog so you stay on the list. /clients/new
 * still works as a direct URL.
 */
export function AddClientButton() {
  const [opened, { open, close }] = useDisclosure(false);
  return (
    <>
      <Button data-tour="add-client" leftSection={<IconPlus size={18} aria-hidden />} onClick={open}>
        Add client
      </Button>
      <Modal opened={opened} onClose={close} title="Add a client" centered size="lg">
        <NewClientForm back={<Button variant="subtle" color="ink" onClick={close}>Cancel</Button>} />
      </Modal>
    </>
  );
}
