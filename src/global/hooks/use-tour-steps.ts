"use client";

import { useState } from "react";
import { moveStep, TOUR_STEPS } from "@/global/lib/tour";

/** Which tour step is showing, with next / back / restart. */
export function useTourSteps() {
  const [index, setIndex] = useState(0);
  const last = TOUR_STEPS.length - 1;
  return {
    index,
    step: TOUR_STEPS[index],
    total: TOUR_STEPS.length,
    isFirst: index === 0,
    isLast: index === last,
    next: () => setIndex((i) => moveStep(i, 1)),
    back: () => setIndex((i) => moveStep(i, -1)),
    restart: () => setIndex(0),
  };
}
