import { timingSafeEqual } from "node:crypto";
import { logError } from "@/global/lib/log/log";
import { runEmailJob } from "./_lib/run-email-job";

/** Long enough for a few hundred businesses in batches; the job is safe to rerun if it's cut off. */
export const maxDuration = 60;

/**
 * The scheduled-email job, called by Vercel Cron (see vercel.json). Not app
 * data and not for browsers: it answers only a request carrying
 * `Authorization: Bearer $CRON_SECRET`, which Vercel adds to its cron calls.
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || !matches(request.headers.get("authorization") ?? "", `Bearer ${secret}`)) {
    return new Response("Unauthorized", { status: 401 });
  }
  try {
    return Response.json(await runEmailJob(new Date()));
  } catch (error) {
    logError("emails:job", error);
    return new Response("Email job failed", { status: 500 });
  }
}

/** Constant-time compare, so the secret can't be guessed a character at a time. */
function matches(given: string, expected: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}
