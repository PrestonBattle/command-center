import { intervalLabel } from "@/global/lib/intervals";
import { formatCents } from "@/global/lib/money";
import type { ActivityKind, ActivityRow, ClientServiceRow, PaymentRow } from "@/global/types/supabase/types";

/** One line on a client's timeline. */
export type TimelineEvent = {
  id: string;
  /** "YYYY-MM-DD", for display. */
  date: string;
  /** Sort key: a date or a full timestamp. */
  at: string;
  kind: "joined" | "service_added" | "service_ended" | "payment" | ActivityKind;
  title: string;
  detail?: string;
};

type TimelineInput = {
  signedOn: string;
  services: Pick<ClientServiceRow, "id" | "name" | "amount_cents" | "interval_months" | "started_on" | "ended_on">[];
  payments: Pick<PaymentRow, "id" | "amount_cents" | "paid_on">[];
  activities: Pick<ActivityRow, "id" | "kind" | "body" | "occurred_at">[];
};

/** How many events the panel shows; older ones are left out. */
export const TIMELINE_LIMIT = 50;

const ACTIVITY_TITLES: Record<ActivityKind, string> = {
  note: "Note",
  call: "Call",
  email: "Email",
  payment: "Payment",
  stage_change: "Status changed",
};

/**
 * Everything that happened with a client, newest first. Services, payments
 * and the start date are derived from their own rows (so history exists
 * from day one); notes and status changes come from the activities table.
 */
export function buildTimeline({ signedOn, services, payments, activities }: TimelineInput): TimelineEvent[] {
  const events: TimelineEvent[] = [{ id: "joined", date: signedOn, at: signedOn, kind: "joined", title: "Became a client" }];

  for (const s of services) {
    const detail = `${formatCents(s.amount_cents)} · ${intervalLabel(s.interval_months)}`;
    events.push({ id: `start-${s.id}`, date: s.started_on, at: s.started_on, kind: "service_added", title: `Started ${s.name}`, detail });
    if (s.ended_on) events.push({ id: `end-${s.id}`, date: s.ended_on, at: s.ended_on, kind: "service_ended", title: `Ended ${s.name}` });
  }
  for (const p of payments) {
    if (!p.paid_on) continue;
    events.push({ id: `pay-${p.id}`, date: p.paid_on, at: p.paid_on, kind: "payment", title: `Paid ${formatCents(p.amount_cents)}` });
  }
  for (const a of activities) {
    events.push({
      id: a.id,
      date: a.occurred_at.slice(0, 10),
      at: a.occurred_at,
      kind: a.kind,
      title: ACTIVITY_TITLES[a.kind],
      detail: a.body ?? undefined,
    });
  }

  // Newest first. A full timestamp sorts after a bare date on the same day,
  // so a note written today sits above today's payment.
  return events.sort((a, b) => b.at.localeCompare(a.at)).slice(0, TIMELINE_LIMIT);
}
