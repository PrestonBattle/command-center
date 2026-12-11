"use client";

import { useRef, useState } from "react";

/**
 * Whether a quick-total section shows its full category breakdown. Opening
 * moves focus to the first new input, so keyboard and screen-reader users
 * land where the fields appeared instead of on a button that's gone.
 */
export function useExpenseBreakdown(startOpen: boolean) {
  const [open, setOpen] = useState(startOpen);
  const regionRef = useRef<HTMLDivElement>(null);

  return {
    open,
    regionRef,
    openBreakdown: () => {
      setOpen(true);
      // The inputs exist after the next paint, not yet.
      requestAnimationFrame(() => regionRef.current?.querySelector("input")?.focus());
    },
  };
}
