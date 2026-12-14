import { scheduleTotals, type PaymentStatus, type ScheduledPayment } from "@/global/lib/billing";
import { monthParam, type YearMonth } from "@/global/lib/dates";
import { PAYMENT_STATUS } from "@/global/lib/payment-status";
import type { ClientRow, LeadRow, PaymentRow } from "@/global/types/supabase/types";

/** One client's line: what was expected this month and what actually came in. */
export type ClientLine = { clientName: string; expectedCents: number; receivedCents: number; status: string };

/** A payment with no service (a project fee, a workshop), received this month. */
export type OneOffLine = { paidOn: string; clientName: string; amountCents: number };

/** Everything the monthly summary report shows. Plain data: also feeds the CSV. */
export type MonthlyReport = {
  expectedCents: number;
  receivedCents: number;
  /** Received ÷ expected, as a whole percent; null when nothing was expected. */
  collectedPercent: number | null;
  floorCents: number;
  /** Received minus the floor: above (positive) or below (negative). */
  vsFloorCents: number;
  clients: ClientLine[];
  /** Payments counted as received because their date passed, not confirmed by anyone. */
  assumedCount: number;
  oneOffs: OneOffLine[];
  leadsWon: { name: string; monthlyCents: number | null }[];
  leadsNew: number;
};

type Input = {
  month: YearMonth;
  rows: ScheduledPayment[];
  payments: Pick<PaymentRow, "client_id" | "service_id" | "amount_cents" | "paid_on">[];
  clients: Pick<ClientRow, "id" | "name">[];
  leads: Pick<LeadRow, "name" | "stage" | "stage_changed_at" | "created_at" | "estimated_monthly_cents">[];
  floorCents: number;
};

// Worst first: a client with anything overdue shows "Overdue".
const STATUS_ORDER: PaymentStatus[] = ["overdue", "upcoming", "paid"];

const inMonth = (date: string | null, prefix: string) => !!date && date.startsWith(prefix);

/**
 * Shapes one month for the report. "Received" is cash in: the real amount of
 * every payment marked paid during the month, one-offs included. Not the
 * schedule's amounts, which are what each service expected; a payment
 * recorded at a different amount or date would otherwise be misreported.
 */
export function buildMonthlyReport({ month, rows, payments, clients, leads, floorCents }: Input): MonthlyReport {
  const prefix = `${monthParam(month)}-`;
  const names = new Map(clients.map((c) => [c.id, c.name]));
  const received = payments.filter((p) => inMonth(p.paid_on, prefix));
  const receivedCents = received.reduce((t, p) => t + p.amount_cents, 0);
  const { expectedCents } = scheduleTotals(rows);

  const byClient = new Map<string, { expected: number; received: number; statuses: Set<PaymentStatus> }>();
  const line = (id: string) => {
    let l = byClient.get(id);
    if (!l) byClient.set(id, (l = { expected: 0, received: 0, statuses: new Set() }));
    return l;
  };
  for (const r of rows) {
    line(r.clientId).expected += r.amountCents;
    line(r.clientId).statuses.add(r.status);
  }
  for (const p of received) line(p.client_id).received += p.amount_cents;

  const clientLines: ClientLine[] = [...byClient].map(([id, l]) => {
    const worst = STATUS_ORDER.find((s) => l.statuses.has(s));
    return {
      clientName: names.get(id) ?? "Removed client",
      expectedCents: l.expected,
      receivedCents: l.received,
      status: worst ? PAYMENT_STATUS[worst].label : "One-off",
    };
  });
  clientLines.sort((a, b) => b.expectedCents + b.receivedCents - (a.expectedCents + a.receivedCents));

  return {
    expectedCents,
    receivedCents,
    assumedCount: rows.filter((r) => r.assumed).length,
    collectedPercent: expectedCents > 0 ? Math.round((receivedCents / expectedCents) * 100) : null,
    floorCents,
    vsFloorCents: receivedCents - floorCents,
    clients: clientLines,
    oneOffs: received
      .filter((p) => p.service_id === null)
      .map((p) => ({ paidOn: p.paid_on ?? "", clientName: names.get(p.client_id) ?? "Removed client", amountCents: p.amount_cents }))
      .sort((a, b) => a.paidOn.localeCompare(b.paidOn)),
    // stage_changed_at is a UTC timestamp; its date part is close enough
    // for "won this month" (off by a day at most near midnight).
    leadsWon: leads
      .filter((l) => l.stage === "won" && inMonth(l.stage_changed_at, prefix))
      .map((l) => ({ name: l.name, monthlyCents: l.estimated_monthly_cents })),
    leadsNew: leads.filter((l) => inMonth(l.created_at, prefix)).length,
  };
}
