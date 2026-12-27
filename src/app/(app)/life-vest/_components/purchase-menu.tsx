"use client";

import { ActionIcon, Menu } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { IconArrowBackUp, IconCheck, IconDots, IconPencil, IconTrash } from "@tabler/icons-react";
import { ConfirmDialog } from "@/global/components/confirm-dialog";
import type { PurchaseRow } from "@/global/types/supabase/types";
import { toPurchaseValues } from "../_lib/purchase-schema";
import { editPurchase, removePurchase, setPaidOff } from "../actions";
import { PurchaseDialog } from "./purchase-dialog";

type PurchaseMenuProps = {
  purchase: PurchaseRow;
  /** Its term ran out by itself, so there's nothing left to mark paid off. */
  ended: boolean;
};

/** The "⋯" menu on a purchase: edit it, mark financing paid off (or undo that), remove it. */
export function PurchaseMenu({ purchase, ended }: PurchaseMenuProps) {
  const [editing, edit] = useDisclosure(false);
  const [settling, settle] = useDisclosure(false);
  const [removing, remove] = useDisclosure(false);
  const paidOff = purchase.paid_off_on !== null;

  return (
    <>
      <Menu position="bottom-end" withinPortal>
        <Menu.Target>
          <ActionIcon variant="subtle" color="ink" size={44} aria-label={`Actions for ${purchase.label}`}>
            <IconDots size={18} aria-hidden />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          {purchase.payment_frequency && !ended && (
            <Menu.Item leftSection={paidOff ? <IconArrowBackUp size={16} aria-hidden /> : <IconCheck size={16} aria-hidden />} onClick={settle.open}>
              {paidOff ? "Not paid off yet" : "Mark as paid off"}
            </Menu.Item>
          )}
          <Menu.Item leftSection={<IconPencil size={16} aria-hidden />} onClick={edit.open}>Edit</Menu.Item>
          <Menu.Item color="red" leftSection={<IconTrash size={16} aria-hidden />} onClick={remove.open}>Remove</Menu.Item>
        </Menu.Dropdown>
      </Menu>
      <PurchaseDialog
        opened={editing}
        onClose={edit.close}
        title="Edit purchase"
        initialValues={toPurchaseValues(purchase)}
        action={(values) => editPurchase(purchase.id, values)}
        submitLabel="Save changes"
      />
      <ConfirmDialog
        opened={settling}
        onClose={settle.close}
        title={paidOff ? `Still paying for ${purchase.label}?` : `${purchase.label} is paid off?`}
        message={paidOff ? "Its payments go back into your floor from this month." : "It stops counting toward your floor from this month. Earlier months keep it."}
        confirmLabel={paidOff ? "Put it back" : "Mark as paid off"}
        action={() => setPaidOff(purchase.id, !paidOff)}
      />
      <ConfirmDialog
        opened={removing}
        onClose={remove.close}
        danger
        title={`Remove ${purchase.label}?`}
        message="This takes it out of every month it counted in, past reports included."
        confirmLabel="Remove purchase"
        action={() => removePurchase(purchase.id)}
      />
    </>
  );
}
