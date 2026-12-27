import { describe, expect, it } from "vitest";
import type { PurchaseRow } from "@/global/types/supabase/types";
import { newPurchaseValues, purchaseSchema, toPurchaseColumns, toPurchaseValues, type PurchaseFormValues } from "./purchase-schema";
import { describePurchase, spreadOptions } from "./purchase-text";

const blank: PurchaseFormValues = { ...newPurchaseValues("2026-12-27"), label: "Laptop", amount: "$900" };
const row = (values: typeof blank): PurchaseRow => ({
  id: "1",
  org_id: "o",
  created_at: "",
  paid_off_on: null,
  ...toPurchaseColumns(purchaseSchema.parse(values)),
});

describe("purchase form", () => {
  it("carries over by default after the 15th", () => {
    expect(newPurchaseValues("2026-12-15").spread).toBe("1");
    expect(newPurchaseValues("2026-12-27").spread).toBe("2");
  });

  it("needs a sensible payment only when financed", () => {
    expect(purchaseSchema.safeParse(blank).success).toBe(true);
    const financed = { ...blank, plan: "financed" as const };
    expect(purchaseSchema.safeParse(financed).error?.issues[0]).toMatchObject({ path: ["payment"] });
    expect(purchaseSchema.safeParse({ ...financed, payment: 1000 }).success).toBe(false);
    expect(purchaseSchema.safeParse({ ...financed, payment: 100 }).success).toBe(true);
  });

  it("needs a length only when Other is picked", () => {
    const other = { ...blank, plan: "financed" as const, payment: 100, term: "other" as const };
    expect(purchaseSchema.safeParse(other).error?.issues[0]).toMatchObject({ path: ["term_other"] });
    expect(purchaseSchema.safeParse({ ...other, term_other: 500 }).success).toBe(false);
    expect(row({ ...other, term_other: 18 }).term_months).toBe(18);
    expect(row({ ...other, term: "36" }).term_months).toBe(36);
    expect(row({ ...other, term: "open" }).term_months).toBeNull();
  });

  it("drops the payment when switched back to paid in full", () => {
    expect(row({ ...blank, payment: 100 })).toMatchObject({ payment_frequency: null, payment_cents: null, term_months: null, spread_months: 2 });
  });

  it("round-trips a saved purchase", () => {
    const financed = { ...blank, amount: 900, plan: "financed" as const, frequency: "biweekly" as const, payment: 50, spread: "1" as const, term: "other" as const, term_other: 18 };
    expect(toPurchaseValues(row(financed))).toEqual(financed);
  });
});

describe("purchase text", () => {
  it("names the real months", () => {
    expect(spreadOptions("2026-12-27").map((o) => o.label)).toEqual(["December only", "Split with January"]);
    expect(describePurchase(row(blank))).toBe("Split across December and January, $450 each");
    expect(describePurchase(row({ ...blank, spread: "1" }))).toBe("All in December");
  });

  it("explains financing", () => {
    const financed = { ...blank, plan: "financed" as const, payment: 50, frequency: "biweekly" as const };
    expect(describePurchase(row(financed))).toBe("$50 every 2 weeks, about $108 a month through November 2027");
    expect(describePurchase(row({ ...financed, term: "open" }))).toMatch(/until you mark it paid off$/);
    expect(describePurchase({ ...row({ ...financed, frequency: "monthly" }), paid_off_on: "2027-02-10" })).toBe("$50 a month. Paid off Feb 10");
  });
});
