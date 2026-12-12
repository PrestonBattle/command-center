"use client";

import { useState } from "react";
import { TOUR_STEPS } from "@/global/lib/tour";

/** Which tour step is showing, and a way to jump to another. */
export function useTourSteps() {
  const [index, setIndex] = useState(0);
  return { index, step: TOUR_STEPS[index], total: TOUR_STEPS.length, setIndex };
}
