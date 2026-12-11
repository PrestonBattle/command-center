"use client";

import { Button } from "@mantine/core";
import { useActionButton } from "@/global/hooks/use-action-button";
import { undoPayment } from "../actions";

/** "Undo" on a recorded payment: deletes it. `label` names it for screen readers. */
export function UndoPaymentButton({ paymentId, label }: { paymentId: string; label: string }) {
  const undo = useActionButton(undoPayment);
  return (
    <div className="flex flex-col items-end gap-1">
      <Button variant="subtle" color="ink" size="compact-sm" loading={undo.pending} onClick={() => undo.run(paymentId)} aria-label={`Undo payment for ${label}`}>
        Undo
      </Button>
      {undo.error && <p role="alert" className="text-xs font-semibold text-[var(--bad)]">{undo.error}</p>}
    </div>
  );
}
