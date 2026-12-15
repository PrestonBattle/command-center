"use client";

import { useState } from "react";
import { useActionButton } from "@/global/hooks/use-action-button";
import { unsubscribe } from "../actions";

/** The unsubscribe button's state: pending, done, or the error to show. */
export function useUnsubscribe(token: string) {
  const [done, setDone] = useState(false);
  const action = useActionButton(unsubscribe, () => setDone(true));
  return { confirm: () => action.run({ token }), done, pending: action.pending, error: action.error };
}
