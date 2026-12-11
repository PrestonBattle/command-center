import { monthParam, type YearMonth } from "@/global/lib/dates";
import type { ClientRow, PaymentRow } from "@/global/types/supabase/types";

/** A payment with no service behind it, as the Money page lists it. */
export type OneOffPayment = { id: string; clientId: string; clientName: string; amountCents: number; paidOn: string };

/** One-off payments received in a month (by date paid), newest first. */
export function oneOffsForMonth(
  payments: PaymentRow[],
  clients: Pick<ClientRow, "id" | "name">[],
  month: YearMonth,
): OneOffPayment[] {
  const names = new Map(clients.map((c) => [c.id, c.name]));
  const prefix = monthParam(month);
  return payments
    .filter((p) => p.service_id === null && p.paid_on?.startsWith(prefix))
    .map((p) => ({
      id: p.id,
      clientId: p.client_id,
      clientName: names.get(p.client_id) ?? "Unknown client",
      amountCents: p.amount_cents,
      paidOn: p.paid_on as string, // the filter above kept only paid rows
    }))
    .sort((a, b) => b.paidOn.localeCompare(a.paidOn));
}
