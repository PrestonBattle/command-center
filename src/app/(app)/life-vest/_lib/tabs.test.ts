import { describe, expect, it } from "vitest";
import { lifeVestTabHref, toLifeVestTab } from "./tabs";

describe("Life vest tabs", () => {
  it("reads ?tab=, defaulting to the dashboard", () => {
    expect(toLifeVestTab("costs")).toBe("costs");
    expect(toLifeVestTab(undefined)).toBe("dashboard");
    expect(toLifeVestTab("nope")).toBe("dashboard");
  });

  it("links the dashboard to the bare page", () => {
    expect(lifeVestTabHref("dashboard")).toBe("/life-vest");
    expect(lifeVestTabHref("costs")).toBe("/life-vest?tab=costs");
  });
});
