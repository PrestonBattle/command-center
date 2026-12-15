import { describe, expect, it } from "vitest";
import type { ScheduledPayment } from "@/global/lib/billing";
import { buildMonthlyReport } from "./monthly-report";

const row = (clientId: string, amountCents: number, status: ScheduledPayment["status"]): ScheduledPayment => ({
  key: `${clientId}-${status}`, clientId, clientName: clientId, serviceId: "s", serviceName: "Retainer",
  amountCents, dueOn: "2026-12-05", status, paymentId: null, paidOn: null, assumed: false,
});

const base = {
  month: { year: 2026, month: 12 },
  clients: [{ id: "a", name: "Acme" }, { id: "b", name: "Bright" }],
  leads: [],
  floorCents: 300000,
};

describe("buildMonthlyReport", () => {
  it("counts what actually came in, one-offs included, not the schedule's amounts", () => {
    const r = buildMonthlyReport({
      ...base,
      rows: [row("a", 100000, "paid"), row("b", 50000, "overdue")],
      payments: [
        { client_id: "a", service_id: "s", amount_cents: 90000, paid_on: "2026-12-06" },
        { client_id: "b", service_id: null, amount_cents: 250000, paid_on: "2026-12-20" },
        { client_id: "a", service_id: "s", amount_cents: 100000, paid_on: "2026-11-30" },
      ],
    });
    expect(r.assumedCount).toBe(0);
    expect(r.expectedCents).toBe(150000);
    expect(r.receivedCents).toBe(340000);
    expect(r.collectedPercent).toBe(227);
    expect(r.vsFloorCents).toBe(40000);
    expect(r.oneOffs).toEqual([{ paidOn: "2026-12-20", clientName: "Bright", amountCents: 250000 }]);
    const bright = r.clients.find((c) => c.clientName === "Bright");
    expect(bright).toMatchObject({ expectedCents: 50000, receivedCents: 250000, status: "Didn't arrive" });
  });

  it("has no percent when nothing was expected", () => {
    const r = buildMonthlyReport({ ...base, rows: [], payments: [] });
    expect(r.collectedPercent).toBeNull();
    expect(r.clients).toEqual([]);
  });

  it("counts leads won and added in the month", () => {
    const lead = { name: "Nova", stage: "won" as const, stage_changed_at: "2026-12-03T10:00:00Z", created_at: "2026-11-20T10:00:00Z", estimated_monthly_cents: 80000 };
    const r = buildMonthlyReport({ ...base, rows: [], payments: [], leads: [lead, { ...lead, name: "Orbit", stage: "new", created_at: "2026-12-01T09:00:00Z" }] });
    expect(r.leadsWon).toEqual([{ name: "Nova", monthlyCents: 80000 }]);
    expect(r.leadsNew).toBe(1);
  });
});
