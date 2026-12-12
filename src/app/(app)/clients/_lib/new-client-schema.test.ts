import { describe, expect, it } from "vitest";
import { newClientSchema } from "./new-client-schema";

const base = { name: "Acme", email: "", retainer: true, amount: "", interval_months: "1", billing_day: "" };

describe("newClientSchema", () => {
  it("needs an amount when the retainer is on", () => {
    const r = newClientSchema.safeParse(base);
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path).toEqual(["amount"]);
  });

  it("accepts a client with no retainer and no amount", () => {
    expect(newClientSchema.safeParse({ ...base, retainer: false }).success).toBe(true);
  });

  it("turns dollars into cents and the billing day into a number", () => {
    const r = newClientSchema.parse({ ...base, amount: "$1,250.50", interval_months: "3", billing_day: "5" });
    expect(r).toMatchObject({ amount: 125050, interval_months: 3, billing_day: 5 });
  });

  it("leaves the billing day empty when blank and rejects 32", () => {
    expect(newClientSchema.parse({ ...base, amount: 100 }).billing_day).toBeUndefined();
    expect(newClientSchema.safeParse({ ...base, amount: 100, billing_day: 32 }).success).toBe(false);
  });
});
