import type { ClientRow, ClientServiceRow, PaymentRow } from "@/global/types/supabase/types";
import { BILLABLE_STATUSES, scheduleForMonth } from "./billing";
import { addMonths, monthOf, monthsBetween } from "./dates";

/** Safety cap on how far back assumed payments are generated (5 years). */
const MAX_MONTHS_BACK = 60;

/**
 * Every payment that counts as money in, for the readers that add things up
 * (reports, history, a client's payment list).
 *
 * Payments are assumed paid on their due date, so most have no row. This
 * returns the real rows plus a stand-in row for each assumed payment (id
 * `assumed:<service>:<due date>`, paid on its due date at the service's
 * amount). Rows marked "didn't arrive" (no `paid_on`) stay in the list so
 * the schedule can still see them; readers that sum money skip them.
 *
 * A client who is now paused or ended has no known stop date, so their
 * assumed payments run only up to their last real payment's due date. That
 * keeps their history without inventing months after they left.
 *
 * Do NOT use this where real rows are needed (service changes, CSV export).
 */
export function effectivePayments(input: {
  today: string;
  clients: Pick<ClientRow, "id" | "name" | "status">[];
  services: ClientServiceRow[];
  payments: PaymentRow[];
}): PaymentRow[] {
  const { today, clients, services, payments } = input;
  if (services.length === 0) return payments;

  const thisMonth = monthOf(today);
  const first = services.map((s) => monthOf(s.started_on)).reduce((a, b) => (monthsBetween(a, b) < 0 ? b : a));
  const span = Math.min(monthsBetween(first, thisMonth), MAX_MONTHS_BACK);

  // Treat every client as billable so past months aren't dropped for a client who is paused now.
  const asActive = clients.map((c) => ({ ...c, status: "active" as const }));
  const statusOf = new Map(clients.map((c) => [c.id, c.status]));
  const lastReal = new Map<string, string>();
  for (const p of payments) {
    if (p.paid_on && p.due_on > (lastReal.get(p.client_id) ?? "")) lastReal.set(p.client_id, p.due_on);
  }

  const assumed: PaymentRow[] = [];
  for (let back = span; back >= 0; back--) {
    const month = addMonths(thisMonth, -back);
    for (const r of scheduleForMonth({ month, today, clients: asActive, services, payments })) {
      if (!r.assumed) continue;
      const status = statusOf.get(r.clientId);
      const stillBilling = status !== undefined && BILLABLE_STATUSES.includes(status);
      if (!stillBilling && r.dueOn > (lastReal.get(r.clientId) ?? "")) continue;
      assumed.push({
        id: `assumed:${r.key}`,
        org_id: "",
        client_id: r.clientId,
        service_id: r.serviceId,
        created_at: "",
        amount_cents: r.amountCents,
        due_on: r.dueOn,
        paid_on: r.dueOn,
      });
    }
  }
  return [...payments, ...assumed];
}
