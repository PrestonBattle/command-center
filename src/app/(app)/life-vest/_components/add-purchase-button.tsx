"use client";

import { Button } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconPlus } from "@tabler/icons-react";
import { newPurchaseValues } from "../_lib/purchase-schema";
import { addPurchase } from "../actions";
import { PurchaseDialog } from "./purchase-dialog";

/** "Add a purchase" and its dialog. */
export function AddPurchaseButton({ today }: { today: string }) {
  const [opened, { open, close }] = useDisclosure(false);
  return (
    <>
      <Button leftSection={<IconPlus size={16} aria-hidden />} onClick={open}>Add a purchase</Button>
      <PurchaseDialog opened={opened} onClose={close} title="Add a purchase" initialValues={newPurchaseValues(today)} action={addPurchase} submitLabel="Add purchase" />
    </>
  );
}
