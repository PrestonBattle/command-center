"use client";

import { Button } from "@mantine/core";
import { Callout } from "@/global/components/layout";
import type { ActionResult } from "@/global/lib/action-result";
import { useResendCode } from "../_hooks/use-resend-code";

type ResendCodeProps = {
  email: string;
  /** The server action that emails a fresh code to `email`. */
  action: (input: { email: string }) => Promise<ActionResult>;
  onStartOver: () => void;
  /** Label for going back, e.g. "Use a different email". */
  startOverLabel: string;
};

/**
 * The way out of an emailed-code step when the code didn't arrive or went
 * to the wrong address. Used by signup verification and password reset.
 */
export function ResendCode({ email, action, onStartOver, startOverLabel }: ResendCodeProps) {
  const { resend, pending, error, resent } = useResendCode(action, email);

  return (
    <div className="flex flex-col gap-3">
      {error && <Callout tone="bad" role="alert" title={error} />}
      {resent && <Callout tone="ok" role="status" title="New code sent. Use the newest one." />}
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="subtle" color="ink" loading={pending} onClick={resend}>
          Send a new code
        </Button>
        <Button variant="subtle" color="ink" onClick={onStartOver}>
          {startOverLabel}
        </Button>
      </div>
    </div>
  );
}
