import { describe, expect, it } from "vitest";
import { moveStep, TOUR_STEPS } from "./tour";

describe("moveStep", () => {
  it("moves forward and back", () => {
    expect(moveStep(1, 1)).toBe(2);
    expect(moveStep(2, -1)).toBe(1);
  });

  it("stays inside the tour", () => {
    expect(moveStep(0, -1)).toBe(0);
    expect(moveStep(TOUR_STEPS.length - 1, 1)).toBe(TOUR_STEPS.length - 1);
  });
});

describe("TOUR_STEPS", () => {
  it("has unique ids and no empty text", () => {
    expect(new Set(TOUR_STEPS.map((s) => s.id)).size).toBe(TOUR_STEPS.length);
    for (const s of TOUR_STEPS) expect(s.title && s.body && s.href.startsWith("/")).toBeTruthy();
  });
});
