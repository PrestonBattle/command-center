import "server-only";

import type { DataLayer } from "@/global/data";

/**
 * Saves a one-off payment: no service, due the day it was paid. Shared by
 * the Money page and the client page. The client is looked up first so a
 * made-up id fails with a message instead of a database error.
 * Throws; call it inside attempt().
 */
export async function saveOneOffPayment(
  dl: DataLayer,
  payment: { clientId: string; amount: number; paid_on: string },
): Promise<void> {
  const client = await dl.clients.get(payment.clientId);
  if (!client) throw new Error("Client not found");
  await dl.payments.insert({
    client_id: client.id,
    service_id: null,
    amount_cents: payment.amount,
    due_on: payment.paid_on,
    paid_on: payment.paid_on,
  });
}
