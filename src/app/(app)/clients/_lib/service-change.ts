import { addMonths, daysInMonth, isoDate, monthOf, parseIso } from "@/global/lib/dates";
import type { ClientServiceRow } from "@/global/types/supabase/types";

/** What saving "Edit service" does to the database. */
export type ServiceChange =
  | { kind: "none" }
  | { kind: "update"; changes: Pick<ClientServiceRow, "amount_cents" | "interval_months"> }
  | {
      kind: "replace";
      /** The current version stops at the end of this month. */
      endOn: string;
      /** The new version, from the 1st of next month on the same billing day. */
      next: Pick<ClientServiceRow, "client_id" | "name" | "amount_cents" | "interval_months" | "billing_day" | "started_on">;
    };

/**
 * Decides how a price or interval change is saved.
 *
 * Expected payments are computed from the service's current amount and
 * interval, even for months already paid (global/lib/billing.ts). So a
 * service with recorded payments is never edited in place: that would
 * rewrite past months' amounts and, for an interval change, move past due
 * dates (months already settled could show as overdue). Instead the current
 * version ends this month and a new one starts next month. A service with no
 * payments yet has no history to protect, so it's simply updated.
 */
export function planServiceChange(
  service: Pick<ClientServiceRow, "client_id" | "name" | "amount_cents" | "interval_months" | "billing_day" | "started_on">,
  wanted: { amountCents: number; intervalMonths: number },
  context: { today: string; hasPayments: boolean },
): ServiceChange {
  const changes = { amount_cents: wanted.amountCents, interval_months: wanted.intervalMonths };
  if (changes.amount_cents === service.amount_cents && changes.interval_months === service.interval_months) {
    return { kind: "none" };
  }
  if (!context.hasPayments) return { kind: "update", changes };

  const thisMonth = monthOf(context.today);
  const nextMonth = addMonths(thisMonth, 1);
  return {
    kind: "replace",
    endOn: isoDate(thisMonth.year, thisMonth.month, daysInMonth(thisMonth)),
    next: {
      client_id: service.client_id,
      name: service.name,
      ...changes,
      // Keep the day they're used to paying on.
      billing_day: service.billing_day ?? parseIso(service.started_on).day,
      started_on: isoDate(nextMonth.year, nextMonth.month, 1),
    },
  };
}
