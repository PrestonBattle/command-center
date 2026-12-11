import { z } from "zod";

/**
 * The rule for choosing a password, shared by signup and password reset so
 * the two can't drift apart. Not used by login: an existing password is
 * checked by the server, never re-validated against today's rule.
 */
export const newPasswordField = z
  .string()
  .min(8, "Password must be at least 8 characters.")
  // bcrypt truncates at 72 BYTES. Without this cap, anything typed
  // past the limit is silently ignored -- so "hunter2...<73 chars>x"
  // and "...<73 chars>y" would both log in.
  .max(72, "Password must be 72 characters or fewer.");
