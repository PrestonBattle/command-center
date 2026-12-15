"use client";

import { useState } from "react";
import { useActionButton } from "@/global/hooks/use-action-button";
import { setEmailSetting } from "../actions";

/**
 * One email switch: flips at once, saves in the background, and flips back
 * with a message if the save fails, so the switch never shows a setting
 * that isn't saved.
 */
export function useEmailSwitch(kind: "weekly" | "monthly", initial: boolean) {
  const [on, setOn] = useState(initial);
  const save = useActionButton(setEmailSetting);

  function toggle(next: boolean) {
    setOn(next);
    save.run({ kind, on: next });
  }

  // A failed save puts the switch back where the database still is.
  const shown = save.error ? !on : on;
  return { on: shown, toggle, pending: save.pending, error: save.error };
}
