"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "@mantine/form";
import { zod4Resolver } from "mantine-form-zod-resolver";
import { registrationSchema } from "../validation";
import { RegisterUserOrg } from "../actions/register";

const EMPTY = {
  firstName: "",
  lastName: "",
  orgName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

/**
 * The signup form: the same zod schema runs here (instant feedback) and
 * again on the server (the check that actually counts).
 *
 * `onNeedsCode` runs when Supabase's "Confirm email" is on, so the page can
 * ask for the emailed code. With it off the person is already signed in
 * and goes straight to the app.
 */
export function useSignupForm(onNeedsCode: (email: string) => void) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState<string | null>(null);

  const form = useForm({
    mode: "uncontrolled",
    initialValues: EMPTY,
    validate: zod4Resolver(registrationSchema),
  });

  const onSubmit = form.onSubmit((values) => {
    setFormError(null);

    startTransition(async () => {
      const result = await RegisterUserOrg(values);

      if (!result.success) {
        // The duplicate-email case belongs on the field, not in a banner --
        // it's about one specific input the user can go fix.
        if (result.error?.includes("already exists")) {
          form.setFieldError("email", result.error);
        } else {
          setFormError(result.error ?? "Something went wrong. Try again.");
        }
        return;
      }

      if (result.needsVerification) {
        onNeedsCode(values.email.trim().toLowerCase());
        return;
      }
      router.push("/");
    });
  });

  return { form, onSubmit, pending, formError };
}
