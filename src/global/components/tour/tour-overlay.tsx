"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useTourSteps } from "@/global/hooks/use-tour-steps";
import { useTourTarget } from "@/global/hooks/use-tour-target";
import { moveStep, TOUR_STEPS } from "@/global/lib/tour";
import { placeCard, spotlightBox } from "@/global/lib/tour-layout";
import { TourCard } from "./tour-card";

/** Black at 55%, from Mantine's own variable so the scrim follows no theme but never uses a hex. */
const SCRIM = "color-mix(in srgb, var(--mantine-color-black) 55%, transparent)";

/**
 * The guided tour: dims the page, rings the thing each step is about, and
 * navigates between pages as it goes. Mounted only while the tour is open, so
 * every run starts at step 1. A transparent layer catches clicks so the page
 * can't change under the card; Escape or Skip ends it.
 */
export function TourOverlay({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const { index, step, total, setIndex } = useTourSteps();
  const { box, searching } = useTourTarget(step.targets);
  const [card, setCard] = useState({ width: 340, height: 240 });
  const [view, setView] = useState({ width: 1200, height: 800 });

  // Replaying from another page starts back on the Dashboard, where the tour begins.
  useEffect(() => {
    if (pathname !== TOUR_STEPS[0].href) router.push(TOUR_STEPS[0].href);
    // Once, when the tour opens: later route changes are the tour's own.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const measure = () => setView({ width: window.innerWidth, height: window.innerHeight });
    measure();
    window.addEventListener("resize", measure);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", measure);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const move = (by: number) => {
    const next = moveStep(index, by);
    if (TOUR_STEPS[next].href !== pathname) router.push(TOUR_STEPS[next].href);
    setIndex(next);
  };
  const onSize = useCallback((size: { width: number; height: number }) => setCard(size), []);

  const ring = box ? spotlightBox(box) : null;
  const place = placeCard(box, view, card);
  const className =
    place.kind === "pinned" ? `inset-x-3 ${place.edge === "top" ? "top-3" : "bottom-3"} sm:w-[340px]`
    : place.kind === "center" ? "left-1/2 top-1/2 w-[340px] -translate-x-1/2 -translate-y-1/2"
    : "w-[340px]";

  return (
    <>
      {/* Catches clicks so nothing behind the card can be used mid-tour. */}
      <div aria-hidden className="fixed inset-0 z-[400]" />
      {ring ? (
        <div
          aria-hidden
          className="pointer-events-none fixed z-[405] rounded-2xl outline outline-2 outline-[var(--accent)] motion-safe:transition-all motion-safe:duration-200"
          style={{ top: ring.top, left: ring.left, width: ring.width, height: ring.height, boxShadow: `0 0 0 9999px ${SCRIM}` }}
        />
      ) : (
        <div aria-hidden className="pointer-events-none fixed inset-0 z-[405]" style={{ background: SCRIM }} />
      )}
      {/* While the next page is still rendering, hold the card back rather than flash it in the middle. */}
      {!searching && (
        <TourCard
          step={step}
          index={index}
          total={total}
          onBack={() => move(-1)}
          onNext={() => move(1)}
          onClose={onClose}
          className={className}
          style={place.kind === "at" ? { top: place.top, left: place.left } : undefined}
          onSize={onSize}
        />
      )}
    </>
  );
}
