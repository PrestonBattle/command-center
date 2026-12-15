import { describe, expect, it } from "vitest";
import { planServiceChange } from "./service-change";

const service = {
  client_id: "c1",
  name: "Retainer",
  amount_cents: 100000,
  interval_months: 1,
  billing_day: null,
  started_on: "2026-03-15",
};

describe("planServiceChange", () => {
  it("does nothing when nothing changed", () => {
    expect(planServiceChange(service, { amountCents: 100000, intervalMonths: 1 }, { today: "2026-12-11", hasPayments: true })).toEqual({ kind: "none" });
  });

  it("updates in place when no payments were recorded", () => {
    expect(planServiceChange(service, { amountCents: 120000, intervalMonths: 1 }, { today: "2026-12-11", hasPayments: false })).toEqual({
      kind: "update",
      changes: { amount_cents: 120000, interval_months: 1 },
    });
  });

  it("ends this month and starts a new version next month when payments exist", () => {
    expect(planServiceChange(service, { amountCents: 300000, intervalMonths: 3 }, { today: "2026-12-11", hasPayments: true })).toEqual({
      kind: "replace",
      endOn: "2026-12-31",
      next: {
        client_id: "c1",
        name: "Retainer",
        amount_cents: 300000,
        interval_months: 3,
        billing_day: 15,
        started_on: "2027-01-01",
      },
    });
  });

  it("keeps an explicit billing day", () => {
    const plan = planServiceChange({ ...service, billing_day: 1 }, { amountCents: 1, intervalMonths: 1 }, { today: "2026-02-10", hasPayments: true });
    expect(plan.kind === "replace" && plan.next.billing_day).toBe(1);
    expect(plan.kind === "replace" && plan.endOn).toBe("2026-02-28");
  });
});
