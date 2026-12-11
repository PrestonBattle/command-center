"use client";

import { useState } from "react";
import { useActionButton } from "@/global/hooks/use-action-button";
import type { ActionResult } from "@/global/lib/action-result";

/**
 * "Send a new code" for any emailed-code step (signup, password reset).
 * Remembers that a new code went out, so the page can say so: codes
 * expire, and email can be slow or land in spam.
 */
export function useResendCode(action: (input: { email: string }) => Promise<ActionResult>, email: string) {
  const [resent, setResent] = useState(false);
  const button = useActionButton(action, () => setResent(true));
  return {
    resend: () => {
      setResent(false);
      button.run({ email });
    },
    pending: button.pending,
    error: button.error,
    resent,
  };
}
