import { describe, expect, it } from "vitest";
import { planCustomCostSync } from "./custom-costs";

const A = "11111111-1111-4111-8111-111111111111";
const B = "22222222-2222-4222-8222-222222222222";

describe("planCustomCostSync", () => {
  it("inserts new costs, updates kept ones and removes the rest", () => {
    const plan = planCustomCostSync([A, B], [
      { id: A, scope: "personal", label: "Gym", amount: 5000 },
      { scope: "business", label: "Accountant", amount: 20000 },
    ]);
    expect(plan.update).toEqual([{ id: A, scope: "personal", label: "Gym", amount_cents: 5000 }]);
    expect(plan.insert).toEqual([{ scope: "business", label: "Accountant", amount_cents: 20000 }]);
    expect(plan.remove).toEqual([B]);
  });

  it("treats an id it doesn't know as a new row", () => {
    const plan = planCustomCostSync([], [{ id: A, scope: "personal", label: "Gym", amount: 5000 }]);
    expect(plan.update).toEqual([]);
    expect(plan.insert).toHaveLength(1);
  });

  it("removes everything when the list comes back empty", () => {
    expect(planCustomCostSync([A, B], []).remove).toEqual([A, B]);
  });
});
