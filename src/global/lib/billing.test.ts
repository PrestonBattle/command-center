import { describe, expect, it } from "vitest";
import type { ClientServiceRow, PaymentRow } from "@/global/types/supabase/types";
import { dueDateInMonth, monthlyCents, monthlyRevenueCents, paymentsToCheck, scheduleForMonth, scheduleTotals, type ScheduledPayment } from "./billing";

const service = (over: Partial<ClientServiceRow> = {}): ClientServiceRow => ({
  id: "s1",
  org_id: "o",
  client_id: "c1",
  created_at: "",
  name: "Retainer",
  amount_cents: 300_000,
  interval_months: 1,
  billing_day: null,
  started_on: "2026-01-15",
  ended_on: null,
  ...over,
});

describe("dueDateInMonth", () => {
  it("bills monthly on the start day", () => {
    expect(dueDateInMonth(service(), { year: 2026, month: 3 })).toBe("2026-03-15");
  });

  it("skips months between quarterly payments", () => {
    const q = service({ interval_months: 3 });
    expect(dueDateInMonth(q, { year: 2026, month: 4 })).toBe("2026-04-15");
    expect(dueDateInMonth(q, { year: 2026, month: 5 })).toBeNull();
  });

  it("is never due before it starts or after it ends", () => {
    expect(dueDateInMonth(service(), { year: 2025, month: 12 })).toBeNull();
    expect(dueDateInMonth(service({ ended_on: "2026-03-10" }), { year: 2026, month: 3 })).toBeNull();
  });

  it("is not due on a billing day that falls before the service started", () => {
    const s = service({ started_on: "2026-12-12", billing_day: 5 });
    expect(dueDateInMonth(s, { year: 2026, month: 12 })).toBeNull();
    expect(dueDateInMonth(s, { year: 2027, month: 1 })).toBe("2027-01-05");
    expect(dueDateInMonth(service({ started_on: "2026-12-12", billing_day: 20 }), { year: 2026, month: 12 })).toBe("2026-12-20");
  });

  it("moves a billing day past month end to the last day", () => {
    expect(dueDateInMonth(service({ billing_day: 31 }), { year: 2026, month: 2 })).toBe("2026-02-28");
  });
});

describe("monthlyCents and revenue", () => {
  it("spreads longer intervals over months", () => {
    expect(monthlyCents({ amount_cents: 300_000, interval_months: 3 })).toBe(100_000);
  });

  it("only counts billable clients", () => {
    const clients = [
      { id: "c1", status: "active" as const },
      { id: "c2", status: "paused" as const },
    ];
    const services = [service(), service({ id: "s2", client_id: "c2" })];
    expect(monthlyRevenueCents(clients, services, "2026-03-01")).toBe(300_000);
  });
});

describe("scheduleForMonth", () => {
  const clients = [{ id: "c1", name: "Harbor Dental", status: "active" as const }];
  const month = { year: 2026, month: 3 };
  const row = (over: Partial<PaymentRow>): PaymentRow => ({
    id: "p1", org_id: "o", client_id: "c1", service_id: "s1", created_at: "",
    amount_cents: 300_000, due_on: "2026-03-15", paid_on: null, ...over,
  });
  const run = (today: string, payments: PaymentRow[] = [], services = [service()]) =>
    scheduleForMonth({ month, today, clients, services, payments });

  it("assumes a payment is paid once its date has come", () => {
    const [r] = run("2026-03-15");
    expect(r).toMatchObject({ status: "paid", assumed: true, paymentId: null, paidOn: "2026-03-15" });
  });

  it("keeps a future payment upcoming", () => {
    expect(run("2026-03-14")[0]).toMatchObject({ status: "upcoming", assumed: false });
  });

  it("treats a row with no paid date as didn't arrive", () => {
    expect(run("2026-03-20", [row({})])[0]).toMatchObject({ status: "overdue", assumed: false, paymentId: "p1" });
  });

  it("ignores a marker row for a date that hasn't come", () => {
    expect(run("2026-03-10", [row({})])[0]).toMatchObject({ status: "upcoming", paymentId: null });
  });

  it("uses the confirmed row's own amount and date", () => {
    const r = run("2026-03-20", [row({ amount_cents: 250_000, paid_on: "2026-03-17" })])[0];
    expect(r).toMatchObject({ status: "paid", assumed: false, amountCents: 250_000, paidOn: "2026-03-17" });
  });

  it("totals paid, overdue and remaining", () => {
    const services = [service(), service({ id: "s2", billing_day: 28, amount_cents: 50_000 })];
    const rows = run("2026-03-20", [row({})], services);
    expect(scheduleTotals(rows)).toEqual({ expectedCents: 350_000, paidCents: 0, overdueCents: 300_000, remainingCents: 50_000 });
  });
});

describe("paymentsToCheck", () => {
  const rowAt = (dueOn: string, assumed = true) =>
    ({ key: dueOn, dueOn, assumed, clientName: "A" }) as ScheduledPayment;

  it("asks 3 days after the due date and stops after 14", () => {
    const rows = [rowAt("2026-03-18"), rowAt("2026-03-17"), rowAt("2026-03-07"), rowAt("2026-03-06")];
    expect(paymentsToCheck(rows, "2026-03-20").map((r) => r.dueOn)).toEqual(["2026-03-07", "2026-03-17"]);
  });

  it("skips payments someone already answered", () => {
    expect(paymentsToCheck([rowAt("2026-03-10", false)], "2026-03-20")).toEqual([]);
  });
});
