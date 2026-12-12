import { scheduleForMonth } from "@/global/lib/billing";
import { addMonths, monthOf, monthsBetween } from "@/global/lib/dates";
import { intervalLabel } from "@/global/lib/intervals";
import type { ClientRow, ClientServiceRow, PaymentRow } from "@/global/types/supabase/types";
import type { StatementRange } from "./statement-range";

/** A service that ran at some point in the range. */
export type StatementService = { name: string; amountCents: number; interval: string; startedOn: string; endedOn: string | null };
/** A payment the client made in the range. */
export type StatementPayment = { paidOn: string; description: string; amountCents: number };
/** An expected payment, due in the range up to today, not yet paid. */
export type StatementOutstanding = { dueOn: string; description: string; amountCents: number };

/** Everything a client statement shows. Nothing internal: no floor, notes or tags. */
export type Statement = {
  services: StatementService[];
  payments: StatementPayment[];
  paidCents: number;
  outstanding: StatementOutstanding[];
  outstandingCents: number;
};

/** Longest stretch scanned for outstanding payments, so a 1990 start date can't loop for ages. */
const MAX_MONTHS = 120;

/**
 * A statement for one client: services that ran in the range, payments
 * received in it (at the amount actually paid, one-offs included), and
 * expected payments due in it up to today that haven't been marked paid.
 * Outstanding comes from the same schedule the Money page uses, read only.
 */
export function buildStatement(input: {
  client: Pick<ClientRow, "id" | "name" | "status">;
  services: ClientServiceRow[];
  payments: PaymentRow[];
  range: StatementRange;
  today: string;
}): Statement {
  const { client, range, today } = input;
  const services = input.services.filter((s) => s.client_id === client.id);
  const serviceName = new Map(services.map((s) => [s.id, s.name]));
  const describe = (serviceId: string | null) => (serviceId ? (serviceName.get(serviceId) ?? "Service") : "One-off");

  const ran = services
    .filter((s) => s.started_on <= range.to && (!s.ended_on || s.ended_on >= range.from))
    .sort((a, b) => a.started_on.localeCompare(b.started_on))
    .map((s) => ({ name: s.name, amountCents: s.amount_cents, interval: intervalLabel(s.interval_months), startedOn: s.started_on, endedOn: s.ended_on }));

  const payments = input.payments
    .filter((p) => p.client_id === client.id && p.paid_on && p.paid_on >= range.from && p.paid_on <= range.to)
    .sort((a, b) => (a.paid_on ?? "").localeCompare(b.paid_on ?? ""))
    .map((p) => ({ paidOn: p.paid_on as string, description: describe(p.service_id), amountCents: p.amount_cents }));

  const outstanding = outstandingIn(input, services, range.to < today ? range.to : today);

  return {
    services: ran,
    payments,
    paidCents: payments.reduce((t, p) => t + p.amountCents, 0),
    outstanding,
    outstandingCents: outstanding.reduce((t, o) => t + o.amountCents, 0),
  };
}

/** Unpaid expected payments due between the range start and `until`, oldest first. */
function outstandingIn(
  input: Parameters<typeof buildStatement>[0],
  services: ClientServiceRow[],
  until: string,
): StatementOutstanding[] {
  const { client, payments, range, today } = input;
  if (until < range.from) return [];
  const last = monthOf(until);
  const months = Math.min(monthsBetween(monthOf(range.from), last), MAX_MONTHS);
  const rows: StatementOutstanding[] = [];
  for (let back = months; back >= 0; back--) {
    const month = addMonths(last, -back);
    for (const r of scheduleForMonth({ month, today, clients: [client], services, payments })) {
      if (r.status !== "overdue" || r.dueOn < range.from || r.dueOn > until) continue;
      rows.push({ dueOn: r.dueOn, description: r.serviceName, amountCents: r.amountCents });
    }
  }
  return rows;
}
