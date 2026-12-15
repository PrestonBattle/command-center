import type { ClientRow, PaymentRow } from "@/global/types/supabase/types";

/** One calendar month of the year: cash in, split recurring / one-off. */
export type YearMonthLine = {
  /** 1–12. */
  month: number;
  receivedCents: number;
  recurringCents: number;
  oneOffCents: number;
  /** Received minus today's floor; null for months that haven't happened yet. */
  vsFloorCents: number | null;
};

/** One client's year: cash received and its share of the total. */
export type YearClientLine = { clientName: string; receivedCents: number; sharePercent: number };

/** A one-off payment (no service) received during the year. */
export type YearOneOff = { paidOn: string; clientName: string; amountCents: number };

/** Everything the year summary shows. Plain data: also feeds the CSV. */
export type YearReport = {
  year: number;
  totalCents: number;
  recurringCents: number;
  oneOffCents: number;
  floorCents: number;
  /** How many months have happened (12 for a past year, 0 for a future one). */
  monthsElapsed: number;
  monthsAboveFloor: number;
  /** Average received per elapsed month. */
  averageCents: number;
  best: YearMonthLine | null;
  worst: YearMonthLine | null;
  months: YearMonthLine[];
  clients: YearClientLine[];
  oneOffs: YearOneOff[];
};

type Input = {
  year: number;
  /** Today's year and month (org timezone), to tell past months from future ones. */
  today: { year: number; month: number };
  payments: Pick<PaymentRow, "client_id" | "service_id" | "amount_cents" | "paid_on">[];
  clients: Pick<ClientRow, "id" | "name">[];
  /** Today's floor: past floors aren't stored, so every month is compared to it. */
  floorCents: number;
};

/** ?year= → a year to show; anything unparseable or far off falls back to this year. */
export function parseYearParam(value: string | undefined, currentYear: number): number {
  const n = Number(value);
  return Number.isInteger(n) && n >= 2000 && n <= currentYear + 1 ? n : currentYear;
}

/** Months of `year` that have started by `today`: 12, 0, or the current month number. */
function elapsedMonths(year: number, today: { year: number; month: number }): number {
  if (year < today.year) return 12;
  if (year > today.year) return 0;
  return today.month;
}

/**
 * Shapes a calendar year for the report. Received is cash in: the real
 * amount of each payment, by its paid_on date. paid_on is stored as the
 * org's local date (marked paid "today" in its timezone), so the date's
 * year-month prefix is already the right local month.
 *
 * Overlaps money/_lib/revenue-history.ts (PR #56), which buckets the same
 * way for the 12-month chart; merge the two once both have landed.
 */
export function buildYearReport({ year, today, payments, clients, floorCents }: Input): YearReport {
  const names = new Map(clients.map((c) => [c.id, c.name]));
  const nameOf = (id: string) => names.get(id) ?? "Removed client";
  const elapsed = elapsedMonths(year, today);
  const prefix = `${year}-`;
  const paid = payments.filter((p) => p.paid_on?.startsWith(prefix));

  const months: YearMonthLine[] = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1, receivedCents: 0, recurringCents: 0, oneOffCents: 0, vsFloorCents: null,
  }));
  const byClient = new Map<string, number>();
  for (const p of paid) {
    const m = months[Number(p.paid_on!.slice(5, 7)) - 1]; // paid_on checked non-null by the filter above
    if (!m) continue;
    m.receivedCents += p.amount_cents;
    if (p.service_id === null) m.oneOffCents += p.amount_cents;
    else m.recurringCents += p.amount_cents;
    byClient.set(p.client_id, (byClient.get(p.client_id) ?? 0) + p.amount_cents);
  }
  for (const m of months) if (m.month <= elapsed) m.vsFloorCents = m.receivedCents - floorCents;

  const totalCents = months.reduce((t, m) => t + m.receivedCents, 0);
  const oneOffCents = months.reduce((t, m) => t + m.oneOffCents, 0);
  const happened = months.slice(0, elapsed);
  const byReceived = [...happened].sort((a, b) => b.receivedCents - a.receivedCents);

  return {
    year,
    totalCents,
    recurringCents: totalCents - oneOffCents,
    oneOffCents,
    floorCents,
    monthsElapsed: elapsed,
    monthsAboveFloor: happened.filter((m) => (m.vsFloorCents ?? -1) >= 0).length,
    averageCents: elapsed > 0 ? Math.round(totalCents / elapsed) : 0,
    best: byReceived[0] ?? null,
    worst: byReceived.at(-1) ?? null,
    months,
    clients: [...byClient]
      .map(([id, cents]) => ({
        clientName: nameOf(id),
        receivedCents: cents,
        sharePercent: totalCents > 0 ? Math.round((cents / totalCents) * 1000) / 10 : 0,
      }))
      .sort((a, b) => b.receivedCents - a.receivedCents),
    oneOffs: paid
      .filter((p) => p.service_id === null)
      .map((p) => ({ paidOn: p.paid_on ?? "", clientName: nameOf(p.client_id), amountCents: p.amount_cents }))
      .sort((a, b) => a.paidOn.localeCompare(b.paidOn)),
  };
}
