"use client";

import { PasswordInput } from "@mantine/core";
import { Callout, FormActions } from "@/global/components/layout";
import { useActionForm } from "@/global/hooks/use-action-form";
import { notifySaved } from "../_lib/notify-saved";
import { changePasswordSchema, type ChangePasswordInput } from "../_lib/sign-in-schemas";
import { changePassword } from "../sign-in-actions";

const BLANK: ChangePasswordInput = { current: "", password: "", confirm: "" };

/** Current password, then the new one twice. Clears itself once saved. */
export function ChangePasswordForm() {
  const { form, onSubmit, pending, formError } = useActionForm<ChangePasswordInput>({
    schema: changePasswordSchema,
    action: changePassword,
    initialValues: BLANK,
    // Read at success time: the fields shouldn't keep a password around.
    onSuccess: () => {
      form.reset();
      notifySaved("Your password is changed.");
    },
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <h3 className="font-semibold">Password</h3>
      <PasswordInput label="Current password" autoComplete="current-password" key={form.key("current")} {...form.getInputProps("current")} />
      <PasswordInput
        label="New password"
        description="At least 8 characters."
        autoComplete="new-password"
        key={form.key("password")}
        {...form.getInputProps("password")}
      />
      <PasswordInput label="Confirm new password" autoComplete="new-password" key={form.key("confirm")} {...form.getInputProps("confirm")} />
      {formError && <Callout tone="bad" role="alert" title={formError} />}
      <FormActions submitLabel="Change password" pending={pending} />
    </form>
  );
}
