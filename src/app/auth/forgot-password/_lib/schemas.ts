import { z } from "zod";
import { newPasswordField } from "../../_lib/password";

const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter your email.")
  .max(254, "That email is too long.")
  .email("Enter a valid email address.");

/** Step 1: the address to send a reset code to. */
export const requestCodeSchema = z.object({ email: emailField });

/**
 * Step 2: the emailed code plus the new password, checked in one go so the
 * person is never left signed in without having chosen a password.
 */
export const resetPasswordSchema = z
  .object({
    email: emailField,
    // Supabase sends 6 digits by default; projects can set 6-10. Spaces are
    // dropped because people copy codes like "123 456".
    code: z
      .string()
      .transform((v) => v.replace(/\s/g, ""))
      .pipe(z.string().regex(/^\d{6,10}$/, "Enter the code from your email.")),
    password: newPasswordField,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type RequestCodeInput = z.input<typeof requestCodeSchema>;
export type ResetPasswordInput = z.input<typeof resetPasswordSchema>;
