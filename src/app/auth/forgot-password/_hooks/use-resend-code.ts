"use client";

import { useState } from "react";
import { useActionButton } from "@/global/hooks/use-action-button";
import { requestResetCode } from "../actions";

/**
 * "Send a new code" on step 2. Remembers that a new code went out, so the
 * page can say so (codes expire, and email can be slow or land in spam).
 */
export function useResendCode(email: string) {
  const [resent, setResent] = useState(false);
  const button = useActionButton(requestResetCode, () => setResent(true));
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
