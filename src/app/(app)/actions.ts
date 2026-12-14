"use server";

import { cookies } from "next/headers";
import { APPCONFIG } from "@/global/config/config";
import { getAuthUser } from "@/global/data/user";
import { invalid, type ActionResult } from "@/global/lib/action-result";
import { attempt } from "@/global/lib/attempt";
import { buildFeedbackEmail } from "@/global/lib/feedback-email";
import { feedbackSchema } from "@/global/lib/schemas/feedback";
import { sendEmail } from "@/global/lib/send-email";
import { TOUR_COOKIE } from "@/global/lib/tour";

const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Remembers that this browser has seen the app tour, so it doesn't pop up
 * again. A cookie, not a database column, like the theme: nothing here is
 * worth a schema change, and the worst case (a new device) is seeing a
 * one-minute tour once more. No getDataLayer() and no attempt().
 */
export async function markTourSeen(): Promise<ActionResult> {
  (await cookies()).set(TOUR_COOKIE, "1", { path: "/", maxAge: ONE_YEAR, sameSite: "lax" });
  return { ok: true };
}

/**
 * Emails a bug report or feature idea to the support address, with the
 * sender's account email as Reply-To. Nothing is stored: the support inbox is
 * the record, so there's no table to add. Signed-in people only, which keeps
 * strangers from using it to send mail.
 */
export async function sendFeedback(input: unknown): Promise<ActionResult> {
  const parsed = feedbackSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const user = await getAuthUser();
  const support = APPCONFIG.supportEmail;
  if (!user?.email || !support) return { ok: false, formError: "Feedback isn't available right now." };

  const mail = buildFeedbackEmail(parsed.data, { email: user.email, page: parsed.data.page });
  const failed = await attempt("feedback:send", () =>
    sendEmail({ from: `Command Center <${support}>`, to: support, ...mail }),
  );
  return failed ?? { ok: true };
}
