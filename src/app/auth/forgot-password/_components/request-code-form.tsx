"use client";

import { Button, Stack, TextInput } from "@mantine/core";
import { Callout } from "@/global/components/layout";
import { useActionForm } from "@/global/hooks/use-action-form";
import { requestResetCode } from "../actions";
import { requestCodeSchema, type RequestCodeInput } from "../_lib/schemas";

/** Step 1: ask for the email and send a reset code to it. */
export function RequestCodeForm({ onSent }: { onSent: (email: string) => void }) {
  const { form, onSubmit, pending, formError } = useActionForm<RequestCodeInput>({
    schema: requestCodeSchema,
    action: requestResetCode,
    initialValues: { email: "" },
    // Read at success time, after the form exists; trimmed and lowercased
    // to match what the server sent the code to.
    onSuccess: () => onSent(form.getValues().email.trim().toLowerCase()),
  });

  return (
    <form onSubmit={onSubmit} noValidate>
      <Stack gap="md">
        {formError && <Callout tone="bad" role="alert" title={formError} />}
        <TextInput
          label="Email"
          placeholder="you@acmedental.com"
          autoComplete="email"
          type="email"
          {...form.getInputProps("email")}
        />
        <Button type="submit" size="lg" fullWidth mt="sm" loading={pending}>
          Send me a code
        </Button>
      </Stack>
    </form>
  );
}
