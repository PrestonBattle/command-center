"use client";

import { IconCompass } from "@tabler/icons-react";
import { NAV_ACTION_CLASS } from "@/global/components/nav/nav-item-class";
import { useTour } from "./tour-provider";

/** "App tour" in the sidebar's quiet-action style: replays the tour any time. */
export function TourButton() {
  const { open } = useTour();
  return (
    <button type="button" data-tour="tour-button" onClick={open} className={`${NAV_ACTION_CLASS} hover:text-[var(--text)]`}>
      <IconCompass size={18} stroke={1.6} aria-hidden className="shrink-0" />
      App tour
    </button>
  );
}
