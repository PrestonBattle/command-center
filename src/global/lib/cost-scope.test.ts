import { describe, expect, it } from "vitest";
import { scopeToFix } from "./cost-scope";

const custom = [
  { scope: "personal" as const, label: "Gym", amount: 40 },
  { scope: "business" as const, label: "", amount: 10 },
];

describe("scopeToFix", () => {
  it("goes to the side that has the error", () => {
    expect(scopeToFix(["expenses.software"], [], "personal")).toBe("business");
    expect(scopeToFix(["custom.1.label"], custom, "personal")).toBe("business");
  });

  it("stays put when this side has one too", () => {
    expect(scopeToFix(["expenses.software", "expenses.housing"], [], "personal")).toBe("personal");
  });

  it("stays put for shared fields", () => {
    expect(scopeToFix(["tax_rate"], [], "business")).toBe("business");
  });
});
