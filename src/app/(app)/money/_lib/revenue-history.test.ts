import { describe, expect, it } from "vitest";
import { chartMax, collectedByMonth, monthsAtFloor } from "./revenue-history";

describe("collectedByMonth", () => {
  const last = { year: 2026, month: 3 };

  it("sums paid payments by month, oldest first, ending with the given month", () => {
    const months = collectedByMonth(
      [
        { amount_cents: 1000, paid_on: "2026-03-02" },
        { amount_cents: 500, paid_on: "2026-03-30" },
        { amount_cents: 700, paid_on: "2026-01-15" },
        { amount_cents: 999, paid_on: null },
      ],
      last,
      3,
    );
    expect(months).toEqual([
      { month: { year: 2026, month: 1 }, cents: 700 },
      { month: { year: 2026, month: 2 }, cents: 0 },
      { month: { year: 2026, month: 3 }, cents: 1500 },
    ]);
  });

  it("crosses the year boundary and ignores months outside the window", () => {
    const months = collectedByMonth([{ amount_cents: 100, paid_on: "2025-02-01" }, { amount_cents: 200, paid_on: "2025-04-10" }], last);
    expect(months).toHaveLength(12);
    expect(months[0].month).toEqual({ year: 2025, month: 4 });
    expect(months[0].cents).toBe(200);
  });
});

describe("chartMax", () => {
  it("rounds up to a readable number", () => {
    expect(chartMax([481_700])).toBe(500_000);
    expect(chartMax([120_000, 90_000])).toBe(150_000);
    expect(chartMax([640_000])).toBe(800_000);
    expect(chartMax([250_000])).toBe(250_000);
  });

  it("still draws a scale when there's nothing", () => {
    expect(chartMax([0, 0])).toBe(100_000);
  });
});

describe("monthsAtFloor", () => {
  it("counts months at or above the floor", () => {
    const months = [{ month: { year: 2026, month: 1 }, cents: 500 }, { month: { year: 2026, month: 2 }, cents: 400 }];
    expect(monthsAtFloor(months, 450)).toBe(1);
    expect(monthsAtFloor(months, 0)).toBe(0);
  });
});
