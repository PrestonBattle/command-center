import "server-only";

import type { EmailKind } from "@/global/lib/emails/email-schedule";
import { readUnsubscribeToken } from "@/global/lib/emails/unsubscribe-token";

/** Which email a link's token turns off, or null if the link is bad (or the secret isn't set). */
export function readToken(token: string | undefined): { orgId: string; kind: EmailKind } | null {
  const secret = process.env.EMAIL_TOKEN_SECRET;
  if (!token || !secret) return null;
  return readUnsubscribeToken(token, secret);
}

/** What each email is called on the page. */
export const EMAIL_NAMES: Record<EmailKind, string> = {
  weekly: "the weekly summary",
  monthly: "the monthly report",
};
