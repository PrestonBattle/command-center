import { describe, expect, it } from "vitest";
import { lifeVestTabHref, toLifeVestTab } from "./tabs";

describe("Life vest tabs", () => {
  it("reads ?tab=, defaulting to the monthly costs", () => {
    expect(toLifeVestTab("what-if")).toBe("what-if");
    expect(toLifeVestTab("one-time")).toBe("one-time");
    expect(toLifeVestTab("costs")).toBe("costs");
    expect(toLifeVestTab(undefined)).toBe("costs");
    expect(toLifeVestTab("dashboard")).toBe("costs");
  });

  it("links the monthly costs to the bare page", () => {
    expect(lifeVestTabHref("costs")).toBe("/life-vest");
    expect(lifeVestTabHref("what-if")).toBe("/life-vest?tab=what-if");
  });
});
