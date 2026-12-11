"use client";

import { useState } from "react";
import { useActionForm } from "@/global/hooks/use-action-form";
import { changeEmailSchema, type ChangeEmailInput } from "../_lib/sign-in-schemas";
import { changeEmail } from "../sign-in-actions";

/**
 * The change-email form plus the address a confirmation went to, so the
 * panel can say "check your inbox" until the person clicks the link.
 */
export function useEmailChange() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const action = useActionForm<ChangeEmailInput>({
    schema: changeEmailSchema,
    action: changeEmail,
    initialValues: { email: "" },
    onSuccess: () => {
      setSentTo(action.form.getValues().email.trim().toLowerCase());
      action.form.reset();
    },
  });
  return { ...action, sentTo };
}
