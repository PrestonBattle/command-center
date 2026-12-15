import { describe, expect, it } from "vitest";
import { placeCard, spotlightBox } from "./tour-layout";

const view = { width: 1200, height: 800 };
const card = { width: 340, height: 220 };

describe("spotlightBox", () => {
  it("grows the target on every side", () => {
    expect(spotlightBox({ top: 100, left: 50, width: 200, height: 40 }, 8)).toEqual({ top: 92, left: 42, width: 216, height: 56 });
  });
});

describe("placeCard", () => {
  it("centers with no target", () => {
    expect(placeCard(null, view, card)).toEqual({ kind: "center" });
  });

  it("puts the card to the right of a target on the left (the sidebar)", () => {
    const p = placeCard({ top: 16, left: 16, width: 224, height: 700 }, view, card);
    expect(p).toMatchObject({ kind: "at", left: 256 });
  });

  it("goes below a wide target that fills the width", () => {
    const p = placeCard({ top: 20, left: 260, width: 900, height: 80 }, view, card);
    expect(p).toMatchObject({ kind: "at", top: 116 });
  });

  it("goes above a target at the bottom when nothing else fits", () => {
    const p = placeCard({ top: 700, left: 20, width: 1160, height: 80 }, view, card);
    expect(p).toMatchObject({ kind: "at", top: 700 - 16 - 220 });
  });

  it("pins to the far edge on a phone", () => {
    expect(placeCard({ top: 700, left: 0, width: 300, height: 60 }, { width: 390, height: 844 }, card)).toEqual({ kind: "pinned", edge: "top" });
    expect(placeCard({ top: 40, left: 0, width: 300, height: 60 }, { width: 390, height: 844 }, card)).toEqual({ kind: "pinned", edge: "bottom" });
  });
});
