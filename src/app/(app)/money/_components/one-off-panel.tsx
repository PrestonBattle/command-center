import Link from "next/link";
import { GlassPanel } from "@/global/components/glass/glass-panel";
import { EmptyState } from "@/global/components/layout";
import { RecordPaymentButton } from "@/global/components/payments";
import { formatShortDate } from "@/global/lib/dates";
import { formatCents } from "@/global/lib/money";
import type { OneOffPayment } from "../_lib/one-offs";
import { recordPayment } from "../actions";
import { UndoPaymentButton } from "./undo-payment-button";

type Props = { payments: OneOffPayment[]; clients: { id: string; name: string }[]; today: string };

/**
 * Money that came in outside the regular services this month, with
 * "Record payment" to add one. Kept apart from the schedule above: these
 * were never expected, so they don't count toward collected-vs-expected.
 */
export function OneOffPanel({ payments, clients, today }: Props) {
  const total = payments.reduce((t, p) => t + p.amountCents, 0);
  return (
    <GlassPanel
      title="One-off payments"
      description={payments.length ? `${formatCents(total)} this month, on top of the expected payments` : undefined}
      actions={<RecordPaymentButton action={recordPayment} clients={clients} today={today} />}
    >
      {payments.length === 0 ? (
        <EmptyState title="None this month" description="Project fees, workshops, anything outside a regular service." />
      ) : (
        <table className="w-full text-sm">
          <caption className="sr-only">One-off payments</caption>
          <thead>
            <tr className="text-left text-[var(--text-muted)]">
              <th scope="col" className="pb-2 font-semibold">Paid</th>
              <th scope="col" className="pb-2 font-semibold">Client</th>
              <th scope="col" className="pb-2 text-right font-semibold">Amount</th>
              <th scope="col" className="pb-2"><span className="sr-only">Action</span></th>
            </tr>
          </thead>
          <tbody>
            {payments.map((p) => (
              <tr key={p.id} className="border-t border-[var(--divider)]">
                <td className="py-3 text-[var(--text-muted)]">{formatShortDate(p.paidOn)}</td>
                <td className="py-3 font-semibold"><Link href={`/clients/${p.clientId}`} className="hover:underline">{p.clientName}</Link></td>
                <td className="py-3 text-right font-semibold tabular-nums">{formatCents(p.amountCents)}</td>
                <td className="py-3 pl-2 text-right"><UndoPaymentButton paymentId={p.id} label={`${p.clientName}, ${formatShortDate(p.paidOn)}`} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </GlassPanel>
  );
}
