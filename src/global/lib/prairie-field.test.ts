import { describe, expect, it } from "vitest";
import { PRAIRIE_FIELD, PRAIRIE_VIEWBOX, prairieStrokes } from "./prairie-field";

describe("prairieStrokes", () => {
  it("draws the same field every time, so server and client match", () => {
    expect(prairieStrokes()).toEqual(prairieStrokes());
  });

  it("draws one stroke per count, each within the tone range", () => {
    const strokes = prairieStrokes();
    expect(strokes).toHaveLength(PRAIRIE_FIELD.count);
    for (const s of strokes) {
      expect(s.tone).toBeGreaterThanOrEqual(35);
      expect(s.tone).toBeLessThanOrEqual(100);
      expect(s.d).not.toContain("NaN");
    }
  });

  it("runs every stroke past both edges, so the blur never shows an end", () => {
    for (const { d } of prairieStrokes()) {
      const numbers = d.match(/-?\d+/g)!.map(Number); // every path has coordinates
      expect(numbers[0]).toBeLessThan(0);
      expect(numbers.at(-2)).toBeGreaterThan(PRAIRIE_VIEWBOX.width);
    }
  });
});
