"use client";

import { GlassPanel } from "@/global/components/glass/glass-panel";
import { useResetFlow } from "../_hooks/use-reset-flow";
import { RequestCodeForm } from "./request-code-form";
import { ResetPasswordForm } from "./reset-password-form";

/** Both steps of the reset in one panel: ask for a code, then use it. */
export function ForgotPasswordFlow() {
  const { sentTo, codeSent, startOver } = useResetFlow();

  return (
    <GlassPanel padding="lg">
      {sentTo ? (
        // keyed so "Use a different email" → a new address starts clean.
        <ResetPasswordForm key={sentTo} email={sentTo} onStartOver={startOver} />
      ) : (
        <RequestCodeForm onSent={codeSent} />
      )}
    </GlassPanel>
  );
}
