import { z } from "zod";
import { codeEmailField } from "@/app/auth/_lib/email-code";
import { newPasswordField } from "@/app/auth/_lib/password";

/**
 * Change password: the current one proves it's really you (a borrowed,
 * unlocked laptop shouldn't be enough), then the new one under signup's rule.
 */
export const changePasswordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password."),
    password: newPasswordField,
    confirm: z.string().min(1, "Confirm your new password."),
  })
  .refine((d) => d.password === d.confirm, { message: "Passwords do not match.", path: ["confirm"] })
  .refine((d) => d.password !== d.current, { message: "Pick a password you aren't using now.", path: ["password"] });

export type ChangePasswordInput = z.input<typeof changePasswordSchema>;

/** Change email: the new address, normalized like every other login email. */
export const changeEmailSchema = z.object({ email: codeEmailField });

export type ChangeEmailInput = z.input<typeof changeEmailSchema>;
