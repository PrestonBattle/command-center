"use client";

import { Button, PasswordInput, Stack, TextInput } from "@mantine/core";
import { Callout } from "@/global/components/layout";
import { useActionForm } from "@/global/hooks/use-action-form";
import { requestResetCode, resetPassword } from "../actions";
import { resetPasswordSchema, type ResetPasswordInput } from "../_lib/schemas";
import { ResendCode } from "../../_components/resend-code";

type ResetPasswordFormProps = {
  /** The address the code was sent to. */
  email: string;
  /** Back to step 1 to use a different address. */
  onStartOver: () => void;
};

/**
 * Step 2: the code from the email and the new password. On success the
 * action signs the person in and sends them to the dashboard.
 */
export function ResetPasswordForm({ email, onStartOver }: ResetPasswordFormProps) {
  const { form, onSubmit, pending, formError } = useActionForm<ResetPasswordInput>({
    schema: resetPasswordSchema,
    action: resetPassword,
    initialValues: { email, code: "", password: "", confirmPassword: "" },
  });

  return (
    <Stack gap="lg">
      {/* role="status" so a screen reader hears that the step changed. */}
      <Callout role="status" title="Check your email">
        If {email} has an account, we sent it a code. It can take a minute, and
        it may land in spam.
      </Callout>

      <form onSubmit={onSubmit} noValidate>
        <Stack gap="md">
          {formError && <Callout tone="bad" role="alert" title={formError} />}
          <TextInput
            label="Code from the email"
            inputMode="numeric"
            autoComplete="one-time-code"
            {...form.getInputProps("code")}
          />
          <PasswordInput
            label="New password"
            description="At least 8 characters."
            autoComplete="new-password"
            {...form.getInputProps("password")}
          />
          <PasswordInput
            label="Confirm new password"
            autoComplete="new-password"
            {...form.getInputProps("confirmPassword")}
          />
          <Button type="submit" size="lg" fullWidth mt="sm" loading={pending}>
            Set password and sign in
          </Button>
        </Stack>
      </form>

      <ResendCode
        email={email}
        action={requestResetCode}
        onStartOver={onStartOver}
        startOverLabel="Use a different email"
      />
    </Stack>
  );
}
