"use client";

import { Button, Stack, TextInput } from "@mantine/core";
import { Callout } from "@/global/components/layout";
import { useActionForm } from "@/global/hooks/use-action-form";
import { ResendCode } from "../../_components/resend-code";
import { resendSignupCode, verifySignupCode } from "../actions/verify";
import { verifySignupSchema, type VerifySignupInput } from "../_lib/verify-schema";

type VerifyEmailFormProps = {
  /** The address that just signed up. */
  email: string;
  /** Back to the signup form, e.g. after a typo in the email. */
  onStartOver: () => void;
};

/**
 * The step after signup when "Confirm email" is on: enter the emailed code
 * to confirm the address, which also signs the person in and starts
 * onboarding. A code rather than a link, so it works when the email is
 * opened on a phone and the signup was on a laptop.
 */
export function VerifyEmailForm({ email, onStartOver }: VerifyEmailFormProps) {
  const { form, onSubmit, pending, formError } = useActionForm<VerifySignupInput>({
    schema: verifySignupSchema,
    action: verifySignupCode,
    initialValues: { email, code: "" },
  });

  return (
    <Stack gap="lg">
      {/* role="status" so a screen reader hears that the step changed. */}
      <Callout role="status" title="Thanks for signing up">
        We sent a 6-digit code to {email}. Enter it to continue. It can take a
        minute, and it may land in spam.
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
          <Button type="submit" size="lg" fullWidth mt="sm" loading={pending}>
            Verify and continue
          </Button>
        </Stack>
      </form>

      <ResendCode
        email={email}
        action={resendSignupCode}
        onStartOver={onStartOver}
        startOverLabel="Wrong email? Start over"
      />
    </Stack>
  );
}
