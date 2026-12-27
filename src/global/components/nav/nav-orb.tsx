import type { CSSProperties } from "react";

/**
 * The glass orb over the current nav item. There is one per nav, and it
 * slides to its new place instead of being redrawn there. `index` is the
 * item's position; -1 (a page outside the nav) fades it out. Only the Prairie
 * themes show it (theme-prairie.css); the others tint the current row.
 *
 * It moves by whole items, so the nav's items must all be the same size.
 */
export function NavOrb({ index }: { index: number }) {
  return (
    <div
      aria-hidden
      className="nav-orb"
      data-hidden={index < 0 || undefined}
      style={{ "--nav-index": Math.max(index, 0) } as CSSProperties}
    />
  );
}
