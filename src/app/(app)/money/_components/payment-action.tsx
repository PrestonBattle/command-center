"use client";

import { Button } from "@mantine/core";
import { useActionButton } from "@/global/hooks/use-action-button";
import type { ScheduledPayment } from "@/global/lib/billing";
import { markNotReceived, markPaid } from "../actions";
import { PaidDifferentButton } from "./paid-different-button";

/**
 * What you can do with a payment. A paid one (assumed or confirmed) can be
 * flagged "Didn't arrive"; one that didn't arrive can be marked paid, or paid
 * at a different amount. Upcoming payments need nothing.
 */
export function PaymentAction({ row, today }: { row: ScheduledPayment; today: string }) {
  const pay = useActionButton(markPaid);
  const miss = useActionButton(markNotReceived);
  const label = `${row.clientName}, ${row.serviceName}`;
  const error = pay.error ?? miss.error;
  const key = { serviceId: row.serviceId, dueOn: row.dueOn };

  return (
    <div className="flex flex-col items-end gap-1">
      {row.status === "paid" && (
        <Button variant="subtle" color="ink" size="compact-sm" loading={miss.pending} onClick={() => miss.run(key)} aria-label={`Mark ${label} as didn't arrive`}>
          Didn&apos;t arrive
        </Button>
      )}
      {row.status === "overdue" && (
        <div className="flex flex-wrap justify-end gap-1">
          <PaidDifferentButton row={row} today={today} />
          <Button variant="light" size="compact-sm" loading={pay.pending} onClick={() => pay.run(key)} aria-label={`Mark ${label} paid`}>
            Mark paid
          </Button>
        </div>
      )}
      {error && <p role="alert" className="text-xs font-semibold text-[var(--bad)]">{error}</p>}
    </div>
  );
}
