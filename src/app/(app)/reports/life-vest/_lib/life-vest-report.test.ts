import { describe, expect, it } from "vitest";
import { lifeVestCsvRows } from "./life-vest-csv";
import { buildLifeVestReport } from "./life-vest-report";

const expenses = [
  { scope: "personal" as const, category: "food", label: "Food & Groceries", amount_cents: 60000 },
  { scope: "personal" as const, category: "housing", label: "Housing", amount_cents: 150000 },
  { scope: "personal" as const, category: null, label: "Dog walker", amount_cents: 12000 },
  { scope: "personal" as const, category: "debt", label: "Debt Payments", amount_cents: 0 },
  { scope: "business" as const, category: "software", label: "Software & Tools", amount_cents: 30000 },
];
const clients = [
  { name: "Harper & Co", monthlyCents: 210000 },
  { name: "Acme Dental", monthlyCents: 120000 },
  { name: "Lumen Yoga", monthlyCents: 40000 },
  { name: "Orbit Labs", monthlyCents: 30000 },
];

describe("buildLifeVestReport", () => {
  const report = buildLifeVestReport({ expenses, taxRate: 0.25, revenueCents: 400000, revenueIsEstimate: false, clients });

  it("lists non-zero costs, presets in order then custom, and splits by scope", () => {
    expect(report.personal.map((c) => c.label)).toEqual(["Housing", "Food & Groceries", "Dog walker"]);
    expect(report.business).toEqual([{ label: "Software & Tools", monthlyCents: 30000 }]);
  });

  it("matches the floor formula, custom costs included", () => {
    // personal 222,000 / 0.75 = 296,000; + business 30,000.
    expect(report.floor.floorCents).toBe(326000);
    expect(report.taxPercent).toBe(25);
    expect(report.coverage.percent).toBe(123);
    expect(report.coverage.gapCents).toBe(74000);
  });

  it("shows the top three clients with their share, and coverage without the biggest", () => {
    expect(report.topClients.map((c) => c.sharePercent)).toEqual([53, 30, 10]);
    expect(report.withoutBiggest).toEqual({ name: "Harper & Co", revenueCents: 190000, percent: 58, gapCents: -136000 });
  });

  it("skips the without-biggest line with a single client", () => {
    const one = buildLifeVestReport({ expenses, taxRate: 0.25, revenueCents: 100000, revenueIsEstimate: true, clients: clients.slice(0, 1) });
    expect(one.withoutBiggest).toBeNull();
    expect(one.coverage.isEstimate).toBe(true);
  });

  it("exports costs then summary rows as CSV", () => {
    const { headers, rows } = lifeVestCsvRows(report);
    expect(headers).toEqual(["Section", "Item", "Monthly amount ($)"]);
    expect(rows[0]).toEqual(["Personal", "Housing", 1500]);
    expect(rows.find((r) => r[1] === "Floor")).toEqual(["Summary", "Floor", 3260]);
  });
});
