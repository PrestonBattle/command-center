/** A box on screen, in CSS pixels from the top-left of the viewport. */
export type Box = { top: number; left: number; width: number; height: number };

/** Where the tour card goes: a fixed position, or pinned to the top or bottom of a small screen. */
export type CardPlacement = { kind: "pinned"; edge: "top" | "bottom" } | { kind: "at"; top: number; left: number } | { kind: "center" };

const GAP = 16;
const MARGIN = 12;

/** The target grown by `pad` on every side, for the spotlight's ring. */
export function spotlightBox(target: Box, pad = 8): Box {
  return { top: target.top - pad, left: target.left - pad, width: target.width + pad * 2, height: target.height + pad * 2 };
}

/**
 * Where to put the tour card so it never covers what it points at.
 * Phones pin it to the screen edge farther from the target. Wider screens
 * try right of the target, then below, then above, kept inside the window;
 * with no target (or no room) it sits in the middle.
 */
export function placeCard(target: Box | null, view: { width: number; height: number }, card: { width: number; height: number }): CardPlacement {
  if (!target) return { kind: "center" };
  if (view.width < 640) {
    return { kind: "pinned", edge: target.top + target.height / 2 > view.height / 2 ? "top" : "bottom" };
  }
  const clampLeft = (left: number) => Math.min(Math.max(left, MARGIN), view.width - card.width - MARGIN);
  const clampTop = (top: number) => Math.min(Math.max(top, MARGIN), view.height - card.height - MARGIN);

  if (target.left + target.width + GAP + card.width + MARGIN <= view.width) {
    return { kind: "at", left: target.left + target.width + GAP, top: clampTop(target.top) };
  }
  if (target.top + target.height + GAP + card.height + MARGIN <= view.height) {
    return { kind: "at", left: clampLeft(target.left), top: target.top + target.height + GAP };
  }
  if (target.top - GAP - card.height >= MARGIN) {
    return { kind: "at", left: clampLeft(target.left), top: target.top - GAP - card.height };
  }
  return { kind: "center" };
}
