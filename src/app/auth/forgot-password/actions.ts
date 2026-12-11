"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/app/supabase/server";
import { invalid, type ActionResult } from "@/global/lib/action-result";
import { logError, logWarn } from "@/global/lib/log/log";
import { requestCodeSchema, resetPasswordSchema } from "./_lib/schemas";

const TOO_MANY = "Too many codes sent. Wait a minute, then try again.";
const BAD_CODE = "That code is wrong or has expired. Check your email or send a new code.";

/**
 * Emails a password reset code. Always reports success for a well-formed
 * address, whether or not it has an account: saying "no account" would
 * tell anyone which emails are registered (the same reason login uses one
 * message for every failure).
 *
 * Rate limiting (R10) goes right below the parse: by email and by IP.
 */
export async function requestResetCode(input: unknown): Promise<ActionResult> {
  const parsed = requestCodeSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(parsed.data.email);
    // Supabase's own email limit is the one failure worth showing: it's
    // per project, so it says nothing about whether this account exists.
    if (error?.status === 429) return { ok: false, formError: TOO_MANY };
    if (error) logWarn("auth:reset-request", error.message, { status: error.status });
  } catch (error) {
    logError("auth:reset-request", error);
    return { ok: false, formError: "Something went wrong. Try again." };
  }
  return { ok: true };
}

/**
 * Checks the emailed code, sets the new password and signs the person in.
 * Both steps run here, so nobody is left signed in on an /auth page (the
 * proxy would bounce them to the dashboard before they chose a password).
 */
export async function resetPassword(input: unknown): Promise<ActionResult> {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { email, code, password } = parsed.data;

  try {
    const supabase = await createClient();
    const verified = await supabase.auth.verifyOtp({ email, token: code, type: "recovery" });
    if (verified.error) {
      if (verified.error.status === 429) return { ok: false, formError: TOO_MANY };
      return { ok: false, formError: BAD_CODE };
    }

    const updated = await supabase.auth.updateUser({ password });
    if (updated.error) {
      // The code is spent and a session now exists. Sign out so the person
      // isn't half-reset (signed in, old password), and ask for a fresh code.
      await supabase.auth.signOut();
      const formError =
        updated.error.code === "same_password"
          ? "That's already your password. Sign in with it, or send a new code to choose a different one."
          : "We couldn't save that password. Send a new code and try a different one.";
      logWarn("auth:reset-update", updated.error.message, { code: updated.error.code });
      return { ok: false, formError };
    }
  } catch (error) {
    logError("auth:reset-password", error);
    return { ok: false, formError: "Something went wrong. Try again." };
  }

  // Same as login: drop the cached signed-out tree before going in.
  revalidatePath("/", "layout");
  redirect("/");
}
