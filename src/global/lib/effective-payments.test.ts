import { describe, expect, it } from "vitest";
import type { ClientServiceRow, PaymentRow } from "@/global/types/supabase/types";
import { effectivePayments } from "./effective-payments";

const service = (over: Partial<ClientServiceRow> = {}): ClientServiceRow => ({
  id: "s1", org_id: "o", client_id: "c1", created_at: "", name: "Retainer",
  amount_cents: 100_000, interval_months: 1, billing_day: 5, started_on: "2026-01-05", ended_on: null, ...over,
});
const row = (over: Partial<PaymentRow>): PaymentRow => ({
  id: "p", org_id: "o", client_id: "c1", service_id: "s1", created_at: "", amount_cents: 100_000,
  due_on: "2026-01-05", paid_on: "2026-01-05", ...over,
});
const active = [{ id: "c1", name: "A", status: "active" as const }];

describe("effectivePayments", () => {
  it("fills in assumed payments up to today", () => {
    const out = effectivePayments({ today: "2026-03-10", clients: active, services: [service()], payments: [] });
    expect(out.map((p) => p.due_on)).toEqual(["2026-01-05", "2026-02-05", "2026-03-05"]);
    expect(out.every((p) => p.paid_on === p.due_on && p.amount_cents === 100_000)).toBe(true);
  });

  it("keeps real rows and does not double count them", () => {
    const real = row({ id: "real", amount_cents: 90_000 });
    const out = effectivePayments({ today: "2026-02-10", clients: active, services: [service()], payments: [real] });
    expect(out.filter((p) => p.due_on === "2026-01-05")).toEqual([real]);
    expect(out).toHaveLength(2);
  });

  it("does not assume a payment that didn't arrive", () => {
    const missed = row({ id: "m", due_on: "2026-02-05", paid_on: null });
    const out = effectivePayments({ today: "2026-02-10", clients: active, services: [service()], payments: [missed] });
    expect(out.filter((p) => p.due_on === "2026-02-05" && p.paid_on)).toEqual([]);
  });

  it("stops a paused client's assumed payments at their last real payment", () => {
    const paused = [{ id: "c1", name: "A", status: "paused" as const }];
    const out = effectivePayments({
      today: "2026-05-10", clients: paused, services: [service()], payments: [row({ due_on: "2026-02-05", paid_on: "2026-02-05" })],
    });
    expect(out.filter((p) => p.id.startsWith("assumed")).map((p) => p.due_on)).toEqual(["2026-01-05"]);
  });
});
