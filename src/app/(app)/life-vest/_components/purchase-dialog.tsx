"use client";

import { Modal } from "@mantine/core";
import type { ComponentProps } from "react";
import { PurchaseForm } from "./purchase-form";

type PurchaseDialogProps = Omit<ComponentProps<typeof PurchaseForm>, "onDone"> & {
  opened: boolean;
  onClose: () => void;
  title: string;
};

/** PurchaseForm in a dialog. The form mounts only while open, so it always starts fresh. */
export function PurchaseDialog({ opened, onClose, title, ...form }: PurchaseDialogProps) {
  return (
    <Modal opened={opened} onClose={onClose} title={title} centered>
      <PurchaseForm {...form} onDone={onClose} />
    </Modal>
  );
}
