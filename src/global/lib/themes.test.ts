import { describe, expect, it } from "vitest";
import { DEFAULT_THEME, toThemeId } from "./themes";

describe("toThemeId", () => {
  it("keeps a known theme", () => {
    expect(toThemeId("harbor")).toBe("harbor");
    expect(toThemeId("ink")).toBe("ink");
    expect(toThemeId("prairie-night")).toBe("prairie-night");
  });

  it("falls back to the default for anything else", () => {
    expect(toThemeId(undefined)).toBe(DEFAULT_THEME);
    expect(toThemeId("purple")).toBe(DEFAULT_THEME);
    // Sunset was removed; people who picked it land on the default.
    expect(toThemeId("sunset")).toBe(DEFAULT_THEME);
    // Off the list for launch; their CSS stays, but the choice falls back.
    expect(toThemeId("harbor-night")).toBe(DEFAULT_THEME);
    expect(toThemeId("paper")).toBe(DEFAULT_THEME);
    expect(toThemeId("")).toBe(DEFAULT_THEME);
  });
});
