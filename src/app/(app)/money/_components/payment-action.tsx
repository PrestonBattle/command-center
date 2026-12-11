"use client";

import { Button } from "@mantine/core";
import { useActionButton } from "@/global/hooks/use-action-button";
import type { ScheduledPayment } from "@/global/lib/billing";
import { markPaid } from "../actions";
import { PaidDifferentButton } from "./paid-different-button";
import { UndoPaymentButton } from "./undo-payment-button";

/** "Mark paid" (or "Other amount") for an expected payment, or "Undo" for a paid one. */
export function PaymentAction({ row, today }: { row: ScheduledPayment; today: string }) {
  const pay = useActionButton(markPaid);
  const label = `${row.clientName}, ${row.serviceName}`;

  if (row.paymentId) return <UndoPaymentButton paymentId={row.paymentId} label={label} />;
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap justify-end gap-1">
        <PaidDifferentButton row={row} today={today} />
        <Button variant="light" size="compact-sm" loading={pay.pending} onClick={() => pay.run({ serviceId: row.serviceId, dueOn: row.dueOn })} aria-label={`Mark ${label} paid`}>
          Mark paid
        </Button>
      </div>
      {pay.error && <p role="alert" className="text-xs font-semibold text-[var(--bad)]">{pay.error}</p>}
    </div>
  );
}
