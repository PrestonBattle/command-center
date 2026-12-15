import { parseIso } from "../dates";

/** The two scheduled emails. Also the value inside an unsubscribe token. */
export type EmailKind = "weekly" | "monthly";

/** Local hour (0–23) from which the day's email may go out. */
export const SEND_FROM_HOUR = 7;

/** An org's email settings, as the sending job reads them. */
export type EmailSettings = {
  timezone: string;
  weekly_digest: boolean;
  monthly_report: boolean;
  last_digest_on: string | null;
  last_monthly_on: string | null;
};

/** The date ("YYYY-MM-DD") and hour in a timezone at a given moment. */
export function localNow(now: Date, timeZone: string): { date: string; hour: number } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, hour: Number(get("hour")) };
}

/**
 * Which emails an org should get now: weekly on a Monday, monthly on the
 * 1st, from SEND_FROM_HOUR local time, if switched on and not already sent
 * that local day. "Not already sent" is what makes a retried or doubled run
 * harmless, and lets the job run hourly or once a day.
 */
export function emailsDue(settings: EmailSettings, now: Date): { kinds: EmailKind[]; localDate: string } {
  const { date, hour } = localNow(now, settings.timezone);
  if (hour < SEND_FROM_HOUR) return { kinds: [], localDate: date };

  const { year, month, day } = parseIso(date);
  const isMonday = new Date(Date.UTC(year, month - 1, day)).getUTCDay() === 1;
  const kinds: EmailKind[] = [];
  if (settings.weekly_digest && isMonday && settings.last_digest_on !== date) kinds.push("weekly");
  if (settings.monthly_report && day === 1 && settings.last_monthly_on !== date) kinds.push("monthly");
  return { kinds, localDate: date };
}
