"use client";

import { useEffect, useState } from "react";
import type { Box } from "@/global/lib/tour-layout";

/** How long to wait for a page to render the thing a step points at. */
const GIVE_UP_MS = 4000;

/** The first on-screen element whose `data-tour` is one of `names` (a hidden sidebar has no size). */
function findVisible(names: string[]): HTMLElement | null {
  for (const name of names) {
    for (const el of document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`)) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return el;
    }
  }
  return null;
}

const sameBox = (a: Box | null, b: Box) => !!a && a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height;

/**
 * Finds what a tour step points at and follows it: waits for the page to
 * render it after a navigation, scrolls it into view once, and keeps
 * re-measuring (the page may scroll, resize or finish loading). `searching`
 * is true until it's found or we give up, so the card can wait instead of
 * flashing in the middle first. Polling, not observers: it is one cheap
 * measurement a few times a second, and it covers every way a box can move.
 */
export function useTourTarget(targets: string[]): { box: Box | null; searching: boolean } {
  // Tagged with the step's key, so a result for the previous step is never shown for this one.
  const [found, setFound] = useState<{ key: string; box: Box | null; gaveUp: boolean }>({ key: "", box: null, gaveUp: false });
  const key = targets.join("|");

  useEffect(() => {
    if (!key) return;
    const names = key.split("|");
    const started = Date.now();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let el: HTMLElement | null = null;
    let scrolled = false;

    const tick = () => {
      // The old page's element can still be here for a moment after navigating: re-find if it was removed.
      if (!el || !el.isConnected) el = findVisible(names);
      if (!el) {
        if (Date.now() - started > GIVE_UP_MS) setFound((f) => (f.key === key && f.gaveUp ? f : { key, box: null, gaveUp: true }));
        return;
      }
      if (!scrolled) {
        scrolled = true;
        el.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
      }
      const r = el.getBoundingClientRect();
      const box = { top: r.top, left: r.left, width: r.width, height: r.height };
      setFound((f) => (f.key === key && !f.gaveUp && sameBox(f.box, box) ? f : { key, box, gaveUp: false }));
    };

    const id = setInterval(tick, 120);
    tick();
    return () => clearInterval(id);
  }, [key]);

  const current = found.key === key ? found : null;
  return { box: current?.box ?? null, searching: key !== "" && !current };
}
