import { describe, expect, it } from "vitest";
import { buildYearReport, parseYearParam } from "./year-report";
import { yearCsvRows } from "./year-csv";

const clients = [{ id: "a", name: "Acme" }, { id: "b", name: "Birch" }];
const payments = [
  { client_id: "a", service_id: "s1", amount_cents: 100_000, paid_on: "2026-01-05" },
  { client_id: "a", service_id: "s1", amount_cents: 100_000, paid_on: "2026-02-05" },
  { client_id: "b", service_id: null, amount_cents: 300_000, paid_on: "2026-02-20" },
  { client_id: "b", service_id: "s2", amount_cents: 50_000, paid_on: "2025-12-31" }, // other year
  { client_id: "b", service_id: "s2", amount_cents: 50_000, paid_on: null }, // unpaid
];

describe("buildYearReport", () => {
  const report = buildYearReport({ year: 2026, today: { year: 2026, month: 3 }, payments, clients, floorCents: 150_000 });

  it("buckets paid payments by month and splits recurring from one-off", () => {
    expect(report.months[0]).toMatchObject({ receivedCents: 100_000, recurringCents: 100_000, oneOffCents: 0 });
    expect(report.months[1]).toMatchObject({ receivedCents: 400_000, recurringCents: 100_000, oneOffCents: 300_000 });
    expect(report.totalCents).toBe(500_000);
    expect(report.oneOffCents).toBe(300_000);
  });

  it("compares only months that have happened to the floor", () => {
    expect(report.months[1].vsFloorCents).toBe(250_000);
    expect(report.months[2].vsFloorCents).toBe(-150_000); // March: started, nothing in yet
    expect(report.months[3].vsFloorCents).toBeNull();
    expect(report.monthsAboveFloor).toBe(1);
    expect(report.averageCents).toBe(Math.round(500_000 / 3));
    expect(report.best?.month).toBe(2);
    expect(report.worst?.month).toBe(3);
  });

  it("ranks clients by what they paid, with their share", () => {
    expect(report.clients).toEqual([
      { clientName: "Birch", receivedCents: 300_000, sharePercent: 60 },
      { clientName: "Acme", receivedCents: 200_000, sharePercent: 40 },
    ]);
    expect(report.oneOffs).toEqual([{ paidOn: "2026-02-20", clientName: "Birch", amountCents: 300_000 }]);
  });

  it("treats a future year as nothing elapsed", () => {
    const future = buildYearReport({ year: 2027, today: { year: 2026, month: 3 }, payments, clients, floorCents: 1 });
    expect(future.monthsElapsed).toBe(0);
    expect(future.best).toBeNull();
    expect(future.averageCents).toBe(0);
  });

  it("writes one CSV with a section column", () => {
    const { headers, rows } = yearCsvRows(report);
    expect(headers[0]).toBe("Section");
    expect(rows[0]).toEqual(["Month", "January 2026", 1000, 1000, 0, -500]);
    expect(rows.some((r) => r[0] === "Client" && r[1] === "Birch")).toBe(true);
  });
});

describe("parseYearParam", () => {
  it("accepts a sensible year and falls back otherwise", () => {
    expect(parseYearParam("2025", 2026)).toBe(2025);
    expect(parseYearParam("abc", 2026)).toBe(2026);
    expect(parseYearParam("1999", 2026)).toBe(2026);
    expect(parseYearParam(undefined, 2026)).toBe(2026);
  });
});
