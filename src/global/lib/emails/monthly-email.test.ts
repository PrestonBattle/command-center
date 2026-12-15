import { describe, expect, it } from "vitest";
import { buildMonthlyEmail, type MonthlyEmailInput } from "./monthly-email";

const BASE: MonthlyEmailInput = {
  businessName: "Nora Studio",
  firstName: "Nora",
  month: { year: 2026, month: 11 },
  report: {
    expectedCents: 1_000_000,
    receivedCents: 900_000,
    collectedPercent: 90,
    floorCents: 800_000,
    vsFloorCents: 100_000,
    assumedCount: 0,
    oneOffs: [],
    leadsWon: [],
    leadsNew: 2,
  },
  unpaid: [],
  appUrl: "https://app.test",
};

describe("buildMonthlyEmail", () => {
  it("names the month and what came in", () => {
    const { subject, text } = buildMonthlyEmail(BASE);
    expect(subject).toBe("November 2026 at Nora Studio: $9,000 collected");
    expect(text).toContain("- Collected $9,000 of $10,000 expected (90%)");
    expect(text).toContain("- $1,000 above your floor");
  });

  it("says when it fell short of the floor, and skips the floor when there isn't one", () => {
    expect(buildMonthlyEmail({ ...BASE, report: { ...BASE.report, vsFloorCents: -50_000 } }).text).toContain("$500 below your floor");
    expect(buildMonthlyEmail({ ...BASE, report: { ...BASE.report, floorCents: 0 } }).text).not.toContain("floor");
  });

  it("links to the full report for that month", () => {
    expect(buildMonthlyEmail(BASE).html).toContain('href="https://app.test/reports/monthly?month=2026-11"');
  });

  it("lists one-offs, unpaid payments and won leads only when there are some", () => {
    const quiet = buildMonthlyEmail(BASE).text;
    expect(quiet).not.toContain("ONE-OFF");
    expect(quiet).not.toContain("DIDN'T ARRIVE");
    expect(quiet).toContain("2 new, 0 won.");

    const busy = buildMonthlyEmail({
      ...BASE,
      report: { ...BASE.report, oneOffs: [{ paidOn: "2026-11-20", clientName: "Maple", amountCents: 40_000 }], leadsWon: [{ name: "Granite CPA", monthlyCents: 120_000 }] },
      unpaid: [{ clientName: "Cedar Yoga", serviceName: "Retainer", amountCents: 90_000, dueOn: "2026-11-28" }],
    }).text;
    expect(busy).toContain("- Maple: $400 (Paid Nov 20)");
    expect(busy).toContain("- Cedar Yoga · Retainer: $900 (Was due Nov 28)");
    expect(busy).toContain("See them on Money: https://app.test/money?month=2026-11");
    expect(busy).toContain("- Won: Granite CPA ($1,200 a month)");
  });
});
