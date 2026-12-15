import { describe, expect, it } from "vitest";
import { EXPENSE_CATEGORIES, type ExpenseCategoryKey } from "./expense-categories";
import { hasBreakdown, QUICK_TOTAL_KEY } from "./quick-floor";

function blank(): Record<ExpenseCategoryKey, number | string> {
  return Object.fromEntries(EXPENSE_CATEGORIES.map((c) => [c.key, ""])) as Record<ExpenseCategoryKey, number | string>;
}

describe("QUICK_TOTAL_KEY", () => {
  it("points at each scope's Other category", () => {
    for (const [scope, key] of Object.entries(QUICK_TOTAL_KEY)) {
      expect(EXPENSE_CATEGORIES.find((c) => c.key === key)?.scope).toBe(scope);
    }
  });
});

describe("hasBreakdown", () => {
  it("is false when everything is blank", () => {
    expect(hasBreakdown(blank(), "personal")).toBe(false);
  });

  it("ignores the quick total itself", () => {
    expect(hasBreakdown({ ...blank(), other_personal: 3000 }, "personal")).toBe(false);
  });

  it("is true when another category in the scope has an amount", () => {
    expect(hasBreakdown({ ...blank(), housing: "1,800" }, "personal")).toBe(true);
  });

  it("only looks at its own scope", () => {
    const values = { ...blank(), software: 120 };
    expect(hasBreakdown(values, "personal")).toBe(false);
    expect(hasBreakdown(values, "business")).toBe(true);
  });

  it("treats zero as blank", () => {
    expect(hasBreakdown({ ...blank(), food: 0, debt: "0" }, "personal")).toBe(false);
  });
});
