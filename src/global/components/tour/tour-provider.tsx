"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import type { ActionResult } from "@/global/lib/action-result";
import { safeAction } from "@/global/lib/safe-action";
import { TourDialog } from "./tour-dialog";

const TourContext = createContext<{ open: () => void } | null>(null);

/**
 * Holds the tour's open state for the whole signed-in app, so a button in the
 * sidebar and one in Settings can both open it. `autoOpen` is true for a
 * browser that hasn't seen the tour: it opens on first render. Closing it any
 * way (Skip, Get started, Escape) calls `onSeen` (a server action that sets
 * the cookie), quietly: a failed save only
 * means it may show once more.
 */
export function TourProvider({ autoOpen, onSeen, children }: { autoOpen: boolean; onSeen: () => Promise<ActionResult>; children: ReactNode }) {
  const [opened, setOpened] = useState(autoOpen);
  const open = useCallback(() => setOpened(true), []);
  const close = useCallback(() => {
    setOpened(false);
    void safeAction(onSeen);
  }, [onSeen]);
  const value = useMemo(() => ({ open }), [open]);

  return (
    <TourContext.Provider value={value}>
      {children}
      <TourDialog opened={opened} onClose={close} />
    </TourContext.Provider>
  );
}

/** Opens the tour from anywhere under `TourProvider`. */
export function useTour() {
  const ctx = useContext(TourContext);
  if (!ctx) throw new Error("useTour must be used inside TourProvider");
  return ctx;
}
