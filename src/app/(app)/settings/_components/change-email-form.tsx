"use client";

import { TextInput } from "@mantine/core";
import { Callout, FormActions } from "@/global/components/layout";
import { useEmailChange } from "../_hooks/use-email-change";

/**
 * Moves the login to a new address. The current one stays in use until the
 * person clicks the link Supabase emails, so the panel says where it went.
 */
export function ChangeEmailForm({ current }: { current: string }) {
  const { form, onSubmit, pending, formError, sentTo } = useEmailChange();

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <h3 className="font-semibold">Email</h3>
      <p className="text-sm text-[var(--text-muted)]">
        You sign in with <span className="font-semibold text-[var(--text)]">{current}</span>.
      </p>
      {sentTo && (
        <Callout role="status" title="Check your email">
          We sent a link to {sentTo}. Your sign-in email changes once you click it. If you get one at {current} too,
          click that as well.
        </Callout>
      )}
      <TextInput label="New email" type="email" autoComplete="email" key={form.key("email")} {...form.getInputProps("email")} />
      {formError && <Callout tone="bad" role="alert" title={formError} />}
      <FormActions submitLabel="Change email" pending={pending} />
    </form>
  );
}
