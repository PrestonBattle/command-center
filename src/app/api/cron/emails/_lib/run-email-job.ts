import "server-only";

import { monthlyEmailInput } from "@/app/(app)/reports/monthly/_lib/monthly-email-input";
import { weeklyDigestInput, type DigestData } from "@/app/(app)/_lib/weekly-digest-input";
import { APPCONFIG } from "@/global/config/config";
import { adminDataLayer, listEmailRecipients, ownerEmail, type EmailRecipient } from "@/global/data/admin";
import { emailsDue, type EmailKind } from "@/global/lib/emails/email-schedule";
import { buildMonthlyEmail } from "@/global/lib/emails/monthly-email";
import { createUnsubscribeToken } from "@/global/lib/emails/unsubscribe-token";
import { buildWeeklyDigest } from "@/global/lib/emails/weekly-digest";
import { logError, logWarn } from "@/global/lib/log/log";
import { sendEmail } from "@/global/lib/send-email";

/** What one run did, returned to the cron caller and handy in the logs. */
export type JobResult = { checked: number; sent: number; failed: number };

type Config = { appUrl: string; tokenSecret: string; from: string };

/** How many businesses are worked on at once: quick, without hammering Supabase or Resend. */
const BATCH = 5;

/**
 * Sends every weekly and monthly email that's due right now. Safe to run as
 * often as you like: `emailsDue` skips anything already sent today, and the
 * sent date is saved only after Resend accepts the email. One business
 * failing is logged and skipped; the rest still go out.
 */
export async function runEmailJob(now: Date): Promise<JobResult> {
  const appUrl = process.env.APP_URL?.replace(/\/$/, "");
  const tokenSecret = process.env.EMAIL_TOKEN_SECRET;
  const support = APPCONFIG.supportEmail;
  if (!appUrl || !tokenSecret || !support) throw new Error("APP_URL, EMAIL_TOKEN_SECRET and supportEmail must be set");
  const config: Config = { appUrl, tokenSecret, from: `Command Center <${support}>` };

  const recipients = await listEmailRecipients();
  const result: JobResult = { checked: recipients.length, sent: 0, failed: 0 };
  for (let i = 0; i < recipients.length; i += BATCH) {
    const outcomes = await Promise.all(recipients.slice(i, i + BATCH).map((r) => sendDue(r, now, config)));
    for (const o of outcomes) {
      result.sent += o.sent;
      result.failed += o.failed;
    }
  }
  return result;
}

async function sendDue({ org, owner }: EmailRecipient, now: Date, config: Config) {
  const outcome = { sent: 0, failed: 0 };
  const { kinds, localDate } = emailsDue(org, now);
  if (kinds.length === 0) return outcome;

  try {
    const dl = adminDataLayer(org.id, owner.id);
    const [to, clients, services, payments, expenses, purchases, leads] = await Promise.all([
      ownerEmail(owner.id),
      dl.clients.list(),
      dl.clientServices.list(),
      dl.payments.list(),
      dl.expenses.list(),
      dl.purchases.list(),
      dl.leads.list(),
    ]);
    if (!to) {
      logWarn("emails:job", "owner has no email address", { orgId: org.id });
      return outcome;
    }
    const data: DigestData = { org, firstName: owner.first_name, today: localDate, clients, services, payments, expenses, purchases, leads };

    for (const kind of kinds) {
      try {
        const links = { appUrl: config.appUrl, unsubscribeUrl: unsubscribeUrl(org.id, kind, config) };
        const email = kind === "weekly" ? buildWeeklyDigest(weeklyDigestInput(data, links)) : buildMonthlyEmail(monthlyEmailInput(data, links));
        await sendEmail({ from: config.from, to, replyTo: config.from, ...email });
        await dl.org.update(kind === "weekly" ? { last_digest_on: localDate } : { last_monthly_on: localDate });
        outcome.sent += 1;
      } catch (error) {
        logError("emails:send", error, { orgId: org.id, kind });
        outcome.failed += 1;
      }
    }
  } catch (error) {
    logError("emails:load", error, { orgId: org.id });
    outcome.failed += kinds.length;
  }
  return outcome;
}

function unsubscribeUrl(orgId: string, kind: EmailKind, { appUrl, tokenSecret }: Config): string {
  return `${appUrl}/unsubscribe?t=${encodeURIComponent(createUnsubscribeToken(orgId, kind, tokenSecret))}`;
}
