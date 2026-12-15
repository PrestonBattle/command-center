"use client";

import { Button } from "@mantine/core";
import Link from "next/link";
import { useUnsubscribe } from "../_hooks/use-unsubscribe";

type Props = { token: string; emailName: string };

/** "Unsubscribe from the weekly summary?" and its button; then what happened. */
export function UnsubscribeConfirm({ token, emailName }: Props) {
  const { confirm, done, pending, error } = useUnsubscribe(token);

  if (done) {
    return (
      <p role="status">
        Done. You won&apos;t get {emailName} any more. You can turn it back on in{" "}
        <Link href="/settings?tab=notifications" className="underline focus-visible:outline-2 focus-visible:outline-[var(--accent)]">
          Settings
        </Link>
        .
      </p>
    );
  }
  return (
    <div className="flex flex-col items-start gap-4">
      <p>Stop sending {emailName}? Your other emails stay as they are.</p>
      <Button onClick={confirm} loading={pending}>
        Unsubscribe
      </Button>
      {error && (
        <p role="alert" className="text-sm font-semibold text-[var(--bad)]">
          {error}
        </p>
      )}
    </div>
  );
}
