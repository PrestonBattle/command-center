"use client";

import { useState } from "react";

/**
 * Which step of the reset the person is on. `sentTo` is the address a code
 * went to; null means they haven't asked for one yet (or chose to start
 * over with a different email).
 */
export function useResetFlow() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  return {
    sentTo,
    codeSent: (email: string) => setSentTo(email),
    startOver: () => setSentTo(null),
  };
}
