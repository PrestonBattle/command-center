"use client";

import { Switch } from "@mantine/core";
import { useEmailSwitch } from "../_hooks/use-email-switch";

type Props = { kind: "weekly" | "monthly"; initial: boolean; label: string; description: string };

/** One email on or off. A real switch with a visible label, so it reads "Weekly summary, switch, on". */
export function EmailSwitch({ kind, initial, label, description }: Props) {
  const { on, toggle, pending, error } = useEmailSwitch(kind, initial);
  return (
    <div>
      <Switch
        checked={on}
        onChange={(e) => toggle(e.currentTarget.checked)}
        disabled={pending}
        label={label}
        description={description}
        size="md"
      />
      {error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-[var(--bad)]">
          {error}
        </p>
      )}
    </div>
  );
}
