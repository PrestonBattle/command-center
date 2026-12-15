import "server-only";

import { logWarn } from "./log/log";

/** One email: plain text always, HTML too when there's a designed version. */
export type OutgoingEmail = {
  from: string;
  to: string;
  subject: string;
  text: string;
  html?: string;
  replyTo?: string;
};

/**
 * Sends an email through Resend's HTTP API. A plain `fetch` so the app needs
 * no extra package. Needs `RESEND_API_KEY` in the environment; `from` must be
 * an address on a domain verified in Resend.
 *
 * Throws on any failure (missing key, network, Resend refusing). Call it
 * inside `attempt()` so the person sees a friendly message and the log gets
 * the detail.
 */
export async function sendEmail(email: OutgoingEmail): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    logWarn("email:send", "RESEND_API_KEY is not set, so no email was sent");
    throw new Error("RESEND_API_KEY is not set");
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: email.from,
      to: [email.to],
      subject: email.subject,
      text: email.text,
      html: email.html,
      reply_to: email.replyTo,
    }),
    // A stuck email service shouldn't leave the dialog spinning forever.
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Resend returned ${res.status}: ${(await res.text()).slice(0, 300)}`);
}
