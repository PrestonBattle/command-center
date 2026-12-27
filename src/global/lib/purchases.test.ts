import { describe, expect, it } from "vitest";
import type { PurchaseRow } from "@/global/types/supabase/types";
import { defaultSpreadMonths, floorInMonth, monthsToPayOff, purchaseCentsInMonth, purchaseCosts, purchaseState } from "./purchases";

const NOV = { year: 2026, month: 11 };
const DEC = { year: 2026, month: 12 };
const JAN = { year: 2027, month: 1 };
const FEB = { year: 2027, month: 2 };

const laptop: PurchaseRow = {
  id: "1",
  org_id: "o",
  created_at: "",
  scope: "business",
  label: "Laptop",
  amount_cents: 90_000,
  starts_on: "2026-12-16",
  spread_months: 2,
  payment_frequency: null,
  payment_cents: null,
  term_months: null,
  paid_off_on: null,
};
const financed: PurchaseRow = { ...laptop, payment_frequency: "monthly", payment_cents: 10_000, spread_months: 1 };
const inMonths = (p: PurchaseRow) => [NOV, DEC, JAN, FEB].map((m) => purchaseCentsInMonth(p, m));

describe("defaultSpreadMonths", () => {
  it("stays in the month up to the 15th and carries over after it", () => {
    expect(defaultSpreadMonths("2026-12-01")).toBe(1);
    expect(defaultSpreadMonths("2026-12-15")).toBe(1);
    expect(defaultSpreadMonths("2026-12-16")).toBe(2);
  });
});

describe("purchaseCentsInMonth", () => {
  it("splits across the year end and then stops", () => {
    expect(inMonths(laptop)).toEqual([0, 45_000, 45_000, 0]);
  });

  it("counts the whole price in one month when asked", () => {
    expect(inMonths({ ...laptop, spread_months: 1 })).toEqual([0, 90_000, 0, 0]);
  });

  it("never loses the odd cent", () => {
    expect(inMonths({ ...laptop, amount_cents: 99_999 })).toEqual([0, 50_000, 49_999, 0]);
  });

  it("counts a financed payment every month until it's paid off", () => {
    expect(inMonths(financed)).toEqual([0, 10_000, 10_000, 10_000]);
    expect(inMonths({ ...financed, paid_off_on: "2027-02-10" })).toEqual([0, 10_000, 10_000, 0]);
  });

  it("ends a financed purchase when its term runs out, or sooner if paid off", () => {
    expect(inMonths({ ...financed, term_months: 2 })).toEqual([0, 10_000, 10_000, 0]);
    expect(inMonths({ ...financed, term_months: 2, paid_off_on: "2027-01-05" })).toEqual([0, 10_000, 0, 0]);
    expect(purchaseState({ ...financed, term_months: 2 }, FEB)).toBe("past");
  });

  it("averages payments every two weeks", () => {
    expect(purchaseCentsInMonth({ ...financed, payment_frequency: "biweekly" }, JAN)).toBe(21_667);
  });
});

describe("monthsToPayOff", () => {
  it("rounds up to whole months", () => {
    expect(monthsToPayOff(financed)).toBe(9);
    expect(monthsToPayOff({ ...financed, payment_cents: 8_000 })).toBe(12);
    expect(monthsToPayOff(laptop)).toBe(0);
  });
});

describe("purchaseState", () => {
  it("knows upcoming, active and past", () => {
    expect([NOV, DEC, JAN, FEB].map((m) => purchaseState(laptop, m))).toEqual(["upcoming", "active", "active", "past"]);
    expect(purchaseState({ ...financed, paid_off_on: "2026-12-20" }, DEC)).toBe("past");
  });
});

describe("floorInMonth", () => {
  const rent = { scope: "business" as const, category: "office", label: "Rent", amount_cents: 100_000 };

  it("adds purchases only to the months they cover", () => {
    expect(floorInMonth([rent], [laptop], DEC, 0.25)).toBe(145_000);
    expect(floorInMonth([rent], [laptop], FEB, 0.25)).toBe(100_000);
  });

  it("grosses personal purchases up for tax like any personal cost", () => {
    expect(floorInMonth([], [{ ...laptop, scope: "personal" }], DEC, 0.25)).toBe(60_000);
  });
});

describe("purchaseCosts", () => {
  it("labels each one and leaves out months it doesn't count", () => {
    expect(purchaseCosts([laptop, financed], DEC).map((c) => c.label)).toEqual(["Laptop (one-time)", "Laptop (financed)"]);
    expect(purchaseCosts([laptop], FEB)).toEqual([]);
  });
});
