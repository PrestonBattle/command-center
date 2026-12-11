"use server";

import { createClient } from "@/app/supabase/server";
import { invalid, type ActionResult } from "@/global/lib/action-result";
import { logError, logWarn } from "@/global/lib/log/log";
import { changeEmailSchema, changePasswordSchema } from "./_lib/sign-in-schemas";

const TRY_AGAIN = "Something went wrong. Try again.";

/*
 * Sign-in changes for the signed-in person. They go through Supabase Auth
 * (the session's own client), not getDataLayer(): the login lives in
 * auth.users, not in our tables. Rate limiting (R10) belongs at the top of
 * both actions, keyed by user and IP, once the limiter exists.
 */

/**
 * Checks the current password by signing in with it, then sets the new one.
 * One message for a wrong current password, like login.
 */
export async function changePassword(input: unknown): Promise<ActionResult> {
  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { current, password } = parsed.data;

  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    const email = data.user?.email;
    if (!email) return { ok: false, formError: "You've been signed out. Sign in again." };

    const check = await supabase.auth.signInWithPassword({ email, password: current });
    if (check.error) {
      return { ok: false, fieldErrors: { current: "That isn't your current password." } };
    }

    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      if (error.code === "same_password") {
        return { ok: false, fieldErrors: { password: "Pick a password you aren't using now." } };
      }
      logWarn("settings:change-password", error.message, { code: error.code });
      return { ok: false, formError: TRY_AGAIN };
    }
  } catch (error) {
    logError("settings:change-password", error);
    return { ok: false, formError: TRY_AGAIN };
  }
  return { ok: true };
}

/**
 * Asks Supabase to move the login to a new address. Nothing changes until
 * the person clicks the link Supabase emails (to the new address, and to
 * the old one too when "Secure email change" is on).
 */
export async function changeEmail(input: unknown): Promise<ActionResult> {
  const parsed = changeEmailSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { email } = parsed.data;

  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    if (!data.user) return { ok: false, formError: "You've been signed out. Sign in again." };
    if (data.user.email?.toLowerCase() === email) {
      return { ok: false, fieldErrors: { email: "That's already your email." } };
    }

    const { error } = await supabase.auth.updateUser({ email });
    if (error) {
      if (error.status === 429) return { ok: false, formError: "Too many emails sent. Wait a minute, then try again." };
      // Same wording whether the address is taken or not, so this can't be
      // used to look up who has an account.
      logWarn("settings:change-email", error.message, { code: error.code });
      return { ok: false, formError: "We couldn't switch to that email. Check it, or try another." };
    }
  } catch (error) {
    logError("settings:change-email", error);
    return { ok: false, formError: TRY_AGAIN };
  }
  return { ok: true };
}
