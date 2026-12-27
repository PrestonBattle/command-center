"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { APPCONFIG } from "@/global/config/config";
import { useIsActive } from "./use-is-active";

/**
 * Which main nav item to show as current, by its place in APPCONFIG.navbar
 * (-1 on pages outside the nav, like Reports). Follows the click rather than
 * the page: the URL only changes once the next page is ready, and an orb that
 * waits for that feels broken. Pass `goTo(href)` to each link's `onNavigate`,
 * which skips new-tab clicks.
 */
export function useNavTarget() {
  const pathname = usePathname();
  const isActive = useIsActive();
  const [clicked, setClicked] = useState<string | null>(null);
  const [seenPath, setSeenPath] = useState(pathname);

  // Arrived somewhere, by a click or the back button: trust the URL again.
  if (pathname !== seenPath) {
    setSeenPath(pathname);
    setClicked(null);
  }

  const index = APPCONFIG.navbar.findIndex(({ href }) => (clicked ? href === clicked : isActive(href)));
  return { index, goTo: setClicked };
}
