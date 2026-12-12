"use client";

import { Button } from "@mantine/core";
import { useActionButton } from "@/global/hooks/use-action-button";
import type { ScheduledPayment } from "@/global/lib/billing";
import { formatShortDate } from "@/global/lib/dates";
import { formatCents } from "@/global/lib/money";
import { confirmPayment, markNotReceived } from "../money/actions";

/** One "did this come in?" line with Yes / No. Both buttons name the payment for screen readers. */
export function PaymentCheckRow({ row }: { row: ScheduledPayment }) {
  const yes = useActionButton(confirmPayment);
  const no = useActionButton(markNotReceived);
  const key = { serviceId: row.serviceId, dueOn: row.dueOn };
  const label = `${row.clientName}, ${formatShortDate(row.dueOn)}`;
  const error = yes.error ?? no.error;

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[var(--divider)] py-3 first:border-t-0">
      <span className="min-w-0 basis-full sm:flex-1 sm:basis-auto">
        <span className="block truncate font-semibold">{row.clientName}</span>
        <span className="text-sm text-[var(--text-muted)]">{row.serviceName} · due {formatShortDate(row.dueOn)}</span>
      </span>
      <span className="font-semibold tabular-nums">{formatCents(row.amountCents)}</span>
      <span className="flex gap-1">
        <Button variant="light" size="compact-sm" loading={yes.pending} disabled={no.pending} onClick={() => yes.run(key)} aria-label={`Yes, ${label} came in`}>
          Yes
        </Button>
        <Button variant="subtle" color="ink" size="compact-sm" loading={no.pending} disabled={yes.pending} onClick={() => no.run(key)} aria-label={`No, ${label} did not arrive`}>
          No
        </Button>
      </span>
      {error && <p role="alert" className="basis-full text-xs font-semibold text-[var(--bad)]">{error}</p>}
    </li>
  );
}
