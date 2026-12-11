import { z } from "zod";
import { newPasswordField } from "../../_lib/password";
import { codeEmailField, emailCodeField } from "../../_lib/email-code";

const emailField = codeEmailField;

/** Step 1: the address to send a reset code to. */
export const requestCodeSchema = z.object({ email: emailField });

/**
 * Step 2: the emailed code plus the new password, checked in one go so the
 * person is never left signed in without having chosen a password.
 */
export const resetPasswordSchema = z
  .object({
    email: emailField,
    code: emailCodeField,
    password: newPasswordField,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type RequestCodeInput = z.input<typeof requestCodeSchema>;
export type ResetPasswordInput = z.input<typeof resetPasswordSchema>;
