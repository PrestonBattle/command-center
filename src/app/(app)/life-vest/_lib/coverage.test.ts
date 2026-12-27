import { describe, expect, it } from "vitest";
import { coverageLabel, coveragePercent } from "./coverage";

describe("coveragePercent", () => {
  it("rounds and handles no floor", () => {
    expect(coveragePercent(525_000, 460_000)).toBe(114);
    expect(coveragePercent(100, 0)).toBe(0);
  });
});

describe("coverageLabel", () => {
  it("says covered at or above the floor", () => {
    expect(coverageLabel(122_000, 100_000)).toBe("122% covered");
    expect(coverageLabel(100_000, 100_000)).toBe("100% covered");
  });

  it("says how far behind below it, even by a few dollars", () => {
    expect(coverageLabel(82_000, 100_000)).toBe("18% behind");
    expect(coverageLabel(99_900, 100_000)).toBe("1% behind");
    expect(coverageLabel(0, 100_000)).toBe("100% behind");
  });
});
