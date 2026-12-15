import { describe, expect, it } from "vitest";
import { settingsTabHref, toSettingsTab } from "./tabs";

describe("toSettingsTab", () => {
  it("keeps a known tab", () => {
    expect(toSettingsTab("account")).toBe("account");
    expect(toSettingsTab("appearance")).toBe("appearance");
    expect(toSettingsTab("data")).toBe("data");
  });

  it("falls back to Business for anything else", () => {
    expect(toSettingsTab(undefined)).toBe("business");
    expect(toSettingsTab("billing")).toBe("business");
    expect(toSettingsTab("")).toBe("business");
  });
});

describe("settingsTabHref", () => {
  it("links Business as the bare page and the rest by ?tab=", () => {
    expect(settingsTabHref("business")).toBe("/settings");
    expect(settingsTabHref("data")).toBe("/settings?tab=data");
  });
});
