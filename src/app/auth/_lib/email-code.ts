import { z } from "zod";

/**
 * The address a code goes to, shared by signup verification and password
 * reset. Trimmed and lowercased so the code is checked against the same
 * address it was sent to.
 */
export const codeEmailField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter your email.")
  .max(254, "That email is too long.")
  .email("Enter a valid email address.");

/**
 * A code from a Supabase email (signup confirmation or password reset).
 * Supabase sends 6 digits by default; projects can set 6-10. Spaces are
 * dropped because people copy codes like "123 456".
 */
export const emailCodeField = z
  .string()
  .transform((v) => v.replace(/\s/g, ""))
  .pipe(z.string().regex(/^\d{6,10}$/, "Enter the code from your email."));
