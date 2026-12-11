"use client";

import { useState } from "react";

/**
 * Which signup step is showing. `awaitingCode` is the address waiting to be
 * confirmed; null means the signup form is showing.
 */
export function useSignupFlow() {
  const [awaitingCode, setAwaitingCode] = useState<string | null>(null);
  return {
    awaitingCode,
    needsCode: (email: string) => setAwaitingCode(email),
    startOver: () => setAwaitingCode(null),
  };
}
