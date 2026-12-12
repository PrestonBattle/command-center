import { describe, expect, it } from "vitest";
import type { ClientServiceRow, PaymentRow } from "@/global/types/supabase/types";
import { buildStatement } from "./statement";
import { parseStatementRange } from "./statement-range";

const client = { id: "c1", name: "Acme Dental", status: "active" as const };

function service(over: Partial<ClientServiceRow> = {}): ClientServiceRow {
  return {
    id: "s1", org_id: "o", client_id: "c1", created_at: "2026-01-01", name: "Retainer",
    amount_cents: 100000, interval_months: 1, billing_day: 5, started_on: "2026-01-01", ended_on: null, ...over,
  };
}

function payment(over: Partial<PaymentRow> = {}): PaymentRow {
  return {
    id: "p1", org_id: "o", client_id: "c1", service_id: "s1", created_at: "2026-01-01",
    amount_cents: 100000, due_on: "2026-01-05", paid_on: "2026-01-06", ...over,
  };
}

describe("parseStatementRange", () => {
  it("defaults to the start of the year through today", () => {
    expect(parseStatementRange(undefined, undefined, "2026-03-15")).toEqual({ from: "2026-01-01", to: "2026-03-15" });
  });

  it("ignores malformed or impossible dates", () => {
    expect(parseStatementRange("2026-02-30", "nope", "2026-03-15")).toEqual({ from: "2026-01-01", to: "2026-03-15" });
  });

  it("swaps a backwards range", () => {
    expect(parseStatementRange("2026-03-01", "2026-01-01", "2026-03-15")).toEqual({ from: "2026-01-01", to: "2026-03-01" });
  });
});

describe("buildStatement", () => {
  const range = { from: "2026-01-01", to: "2026-03-31" };

  it("lists payments in range at the amount paid, one-offs included", () => {
    const s = buildStatement({
      client, range, today: "2026-03-15", services: [service()],
      payments: [
        payment({ amount_cents: 90000 }),
        payment({ id: "p2", service_id: null, amount_cents: 25000, due_on: "2026-02-10", paid_on: "2026-02-10" }),
        payment({ id: "p3", paid_on: "2025-12-20", due_on: "2025-12-05" }),
      ],
    });
    expect(s.payments.map((p) => [p.description, p.amountCents])).toEqual([["Retainer", 90000], ["One-off", 25000]]);
    expect(s.paidCents).toBe(115000);
  });

  it("lists payments marked as not arrived, in range up to today", () => {
    // Payments are assumed paid; only the ones marked "didn't arrive" are owed.
    const missed = [
      payment({ id: "m1", due_on: "2026-02-05", paid_on: null }),
      payment({ id: "m2", due_on: "2026-03-05", paid_on: null }),
    ];
    const s = buildStatement({ client, range, today: "2026-03-15", services: [service()], payments: [payment(), ...missed] });
    // January is paid; Feb 5 and Mar 5 didn't arrive; nothing after today.
    expect(s.outstanding.map((o) => o.dueOn)).toEqual(["2026-02-05", "2026-03-05"]);
    expect(s.outstandingCents).toBe(200000);
  });

  it("keeps only services that ran in the range, and only this client's", () => {
    const s = buildStatement({
      client, range, today: "2026-03-15", payments: [],
      services: [
        service(),
        service({ id: "s2", name: "Old plan", started_on: "2025-01-01", ended_on: "2025-06-30" }),
        service({ id: "s3", client_id: "other", name: "Not theirs" }),
      ],
    });
    expect(s.services.map((x) => x.name)).toEqual(["Retainer"]);
    expect(s.services[0].interval).toBe("Monthly");
  });
});
