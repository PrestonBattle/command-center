import { z } from "zod";
import { codeEmailField, emailCodeField } from "../../_lib/email-code";

/** The signup confirmation step: the address that signed up and its emailed code. */
export const verifySignupSchema = z.object({
  email: codeEmailField,
  code: emailCodeField,
});

/** "Send a new code" on the confirmation step. */
export const resendSignupSchema = z.object({ email: codeEmailField });

export type VerifySignupInput = z.input<typeof verifySignupSchema>;
