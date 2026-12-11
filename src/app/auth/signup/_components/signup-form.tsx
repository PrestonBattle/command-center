"use client";

import { Alert, Button, Divider, Group, PasswordInput, Stack, TextInput } from "@mantine/core";
import { IconAlertCircle } from "@tabler/icons-react";
import { useSignupForm } from "../_hooks/use-signup-form";

/**
 * One panel, no stepper. The volunteer form needed six steps because it
 * had twenty-plus fields; this has six. Splitting them up would add five
 * clicks and hide the best thing about the form -- that it's short.
 */
export function SignupForm({ onNeedsCode }: { onNeedsCode: (email: string) => void }) {
  const { form, onSubmit, pending, formError } = useSignupForm(onNeedsCode);

  return (
    <form onSubmit={onSubmit} noValidate>
      <Stack gap="md">
        {formError && (
          <Alert color="red" icon={<IconAlertCircle size={16} />} title="Couldn't create your account">
            {formError}
          </Alert>
        )}

        <Group grow>
          <TextInput label="First name" autoComplete="given-name" {...form.getInputProps("firstName")} />
          <TextInput label="Last name" autoComplete="family-name" {...form.getInputProps("lastName")} />
        </Group>

        <TextInput
          label="Business name"
          placeholder="Acme Dental"
          description="You can change this later."
          autoComplete="organization"
          {...form.getInputProps("orgName")}
        />

        <TextInput
          label="Phone"
          placeholder="(904) 555-0100"
          autoComplete="tel"
          {...form.getInputProps("phone")}
        />

        <Divider my={4} />

        <TextInput
          label="Email"
          placeholder="you@acmedental.com"
          autoComplete="email"
          {...form.getInputProps("email")}
        />

        <PasswordInput
          label="Password"
          description="At least 8 characters."
          autoComplete="new-password"
          {...form.getInputProps("password")}
        />

        <PasswordInput
          label="Confirm password"
          autoComplete="new-password"
          {...form.getInputProps("confirmPassword")}
        />

        <Button type="submit" fullWidth mt="sm" loading={pending}>
          Create account
        </Button>
      </Stack>
    </form>
  );
}
