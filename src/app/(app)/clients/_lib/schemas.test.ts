import { describe, expect, it } from "vitest";
import { clientDetailsSchema, serviceChangeSchema } from "./schemas";

const base = { clientId: "6f1c1c2e-7a4b-4c55-9d0e-2b1f3a4c5d6e", name: "Acme", website: "", signed_on: "2026-01-15", notes: "" };

describe("clientDetailsSchema", () => {
  it("treats blank website and notes as none", () => {
    const out = clientDetailsSchema.parse(base);
    expect(out.website).toBeUndefined();
    expect(out.notes).toBeUndefined();
  });

  it("adds https:// to a bare domain and keeps an existing scheme", () => {
    expect(clientDetailsSchema.parse({ ...base, website: "acme.com" }).website).toBe("https://acme.com");
    expect(clientDetailsSchema.parse({ ...base, website: "http://acme.com/x" }).website).toBe("http://acme.com/x");
  });

  it("rejects things that aren't web addresses", () => {
    expect(clientDetailsSchema.safeParse({ ...base, website: "not a site" }).success).toBe(false);
    expect(clientDetailsSchema.safeParse({ ...base, website: "javascript:alert(1)" }).success).toBe(false);
  });

  it("requires a name and a date", () => {
    expect(clientDetailsSchema.safeParse({ ...base, name: " " }).success).toBe(false);
    expect(clientDetailsSchema.safeParse({ ...base, signed_on: "" }).success).toBe(false);
  });
});

describe("serviceChangeSchema", () => {
  const change = { clientId: base.clientId, serviceId: "7a2d3e4f-1b2c-4d5e-8f90-a1b2c3d4e5f6", amount: "1,250.50", interval_months: "3" };

  it("turns dollars into cents and the interval into a number", () => {
    const out = serviceChangeSchema.parse(change);
    expect(out.amount).toBe(125050);
    expect(out.interval_months).toBe(3);
  });

  it("needs an amount above zero", () => {
    expect(serviceChangeSchema.safeParse({ ...change, amount: "0" }).success).toBe(false);
  });
});
