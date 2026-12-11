"use client";

import { Button } from "@mantine/core";
import { Callout } from "@/global/components/layout";
import { useResendCode } from "../_hooks/use-resend-code";

type ResendCodeProps = {
  email: string;
  onStartOver: () => void;
};

/** The way out of step 2 when the code didn't arrive or went to the wrong address. */
export function ResendCode({ email, onStartOver }: ResendCodeProps) {
  const { resend, pending, error, resent } = useResendCode(email);

  return (
    <div className="flex flex-col gap-3">
      {error && <Callout tone="bad" role="alert" title={error} />}
      {resent && <Callout tone="ok" role="status" title="New code sent. Use the newest one." />}
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="subtle" color="ink" loading={pending} onClick={resend}>
          Send a new code
        </Button>
        <Button variant="subtle" color="ink" onClick={onStartOver}>
          Use a different email
        </Button>
      </div>
    </div>
  );
}
