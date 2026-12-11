import { describe, expect, it } from "vitest";
import { buildTimeline, TIMELINE_LIMIT } from "./timeline";

const service = { id: "s1", name: "Retainer", amount_cents: 120000, interval_months: 1, started_on: "2026-03-01", ended_on: "2026-10-31" };

describe("buildTimeline", () => {
  it("merges the start date, services, payments and activities, newest first", () => {
    const events = buildTimeline({
      signedOn: "2026-02-15",
      services: [service],
      payments: [
        { id: "p1", amount_cents: 120000, paid_on: "2026-04-01" },
        { id: "p2", amount_cents: 120000, paid_on: null },
      ],
      activities: [{ id: "a1", kind: "note", body: "Wants a quarterly review", occurred_at: "2026-04-01T15:00:00Z" }],
    });
    expect(events.map((e) => e.kind)).toEqual(["service_ended", "note", "payment", "service_added", "joined"]);
    expect(events.find((e) => e.kind === "note")?.detail).toBe("Wants a quarterly review");
    expect(events.find((e) => e.kind === "service_added")?.detail).toContain("Monthly");
  });

  it("leaves out unpaid payments and keeps the newest events only", () => {
    const payments = Array.from({ length: TIMELINE_LIMIT + 5 }, (_, i) => ({
      id: `p${i}`,
      amount_cents: 100,
      paid_on: `2026-01-${String((i % 28) + 1).padStart(2, "0")}`,
    }));
    const events = buildTimeline({ signedOn: "2025-01-01", services: [], payments, activities: [] });
    expect(events).toHaveLength(TIMELINE_LIMIT);
    expect(events.some((e) => e.kind === "joined")).toBe(false);
  });
});
