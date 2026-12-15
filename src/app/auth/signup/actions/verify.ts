"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/app/supabase/server";
import { invalid, type ActionResult } from "@/global/lib/action-result";
import { logError, logWarn } from "@/global/lib/log/log";
import { resendSignupSchema, verifySignupSchema } from "../_lib/verify-schema";

const TOO_MANY = "Too many tries. Wait a minute, then try again.";
const BAD_CODE = "That code is wrong or has expired. Check your email or send a new code.";

/**
 * Confirms a new account with the code from the signup email, which also
 * signs the person in, then sends them into the app (the app layout routes
 * an unfinished business to onboarding).
 */
export async function verifySignupCode(input: unknown): Promise<ActionResult> {
  const parsed = verifySignupSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { email, code } = parsed.data;

  try {
    const supabase = await createClient();
    // "signup" matches the code Supabase's "Confirm signup" email carries.
    const { error } = await supabase.auth.verifyOtp({ email, token: code, type: "signup" });
    if (error) {
      if (error.status === 429) return { ok: false, formError: TOO_MANY };
      return { ok: false, formError: BAD_CODE };
    }
  } catch (error) {
    logError("auth:signup-verify", error);
    return { ok: false, formError: "Something went wrong. Try again." };
  }

  // Drop the cached signed-out tree before going in (same as login).
  revalidatePath("/", "layout");
  redirect("/");
}

/**
 * Emails a fresh signup code. Reports success unless Supabase's email limit
 * was hit, so it can't be used to check which addresses have accounts.
 *
 * Rate limiting (R10) goes right below the parse: by email and by IP.
 */
export async function resendSignupCode(input: unknown): Promise<ActionResult> {
  const parsed = resendSignupSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.resend({ type: "signup", email: parsed.data.email });
    if (error?.status === 429) return { ok: false, formError: TOO_MANY };
    if (error) logWarn("auth:signup-resend", error.message, { status: error.status });
  } catch (error) {
    logError("auth:signup-resend", error);
    return { ok: false, formError: "Something went wrong. Try again." };
  }
  return { ok: true };
}
