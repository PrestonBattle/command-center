import { formatMonth, formatShortDate, monthOf } from "../dates";
import { formatCents } from "../money";
import { renderEmail, type EmailLine, type EmailSection, type RenderedEmail } from "./render-email";

/** What the weekly email needs, already worked out (see `weeklyDigestInput`). */
export type WeeklyDigestInput = {
  businessName: string;
  firstName?: string | null;
  /** "YYYY-MM-DD" in the business's timezone. */
  today: string;
  collectedCents: number;
  expectedCents: number;
  floorCents: number;
  /** Payments that count as paid because their date passed: "did these arrive?". */
  toCheck: { clientName: string; serviceName: string; amountCents: number; dueOn: string }[];
  /** The dashboard's Needs attention lines; `href` is a path in the app. */
  attention: { title: string; detail: string; href: string }[];
  /** The app's address, e.g. "https://app.example.com", no trailing slash. */
  appUrl: string;
  unsubscribeUrl?: string;
};

/**
 * The Monday email: where this month stands against the floor, payments to
 * confirm, and what needs a look. Sections with nothing in them are left
 * out, so a quiet week is a short email.
 */
export function buildWeeklyDigest(input: WeeklyDigestInput): RenderedEmail {
  const { businessName, firstName, today, collectedCents, expectedCents, appUrl } = input;
  const url = (path: string) => `${appUrl}${path}`;
  const month = formatMonth(monthOf(today));
  const sections: EmailSection[] = [monthSection(input, month, url)];

  if (input.toCheck.length > 0) {
    sections.push({
      title: "Did these arrive?",
      intro: "These count as paid on their due date. If one didn't come in, mark it on Money.",
      lines: input.toCheck.map((p) => ({
        text: `${p.clientName} · ${p.serviceName}: ${formatCents(p.amountCents)}`,
        detail: `Due ${formatShortDate(p.dueOn)}`,
      })),
      action: { label: "Check them on Money", href: url("/money") },
    });
  }

  if (input.attention.length > 0) {
    sections.push({
      title: "Needs attention",
      lines: input.attention.map((a) => ({ text: a.title, detail: a.detail, href: url(a.href) })),
    });
  } else if (input.toCheck.length === 0) {
    sections.push({ title: "Needs attention", lines: [{ text: "Nothing needs you this week." }] });
  }

  const collected = `${formatCents(collectedCents)} of ${formatCents(expectedCents)}`;
  return renderEmail({
    subject: `Your week: ${collected} collected in ${month}`,
    preheader: `${businessName}: ${collected} collected so far this month.`,
    heading: `Your week at ${businessName}`,
    intro: `${firstName ? `Good morning, ${firstName}. ` : "Good morning. "}Here's where things stand on ${formatShortDate(today)}.`,
    sections,
    cta: { label: "Open your dashboard", href: url("/") },
    footer: {
      reason: `You get this every Monday because weekly summaries are on for ${businessName}.`,
      settingsUrl: url("/settings?tab=notifications"),
      unsubscribeUrl: input.unsubscribeUrl,
    },
  });
}

function monthSection(input: WeeklyDigestInput, month: string, url: (p: string) => string): EmailSection {
  const { collectedCents, expectedCents, floorCents } = input;
  const lines: EmailLine[] = [
    { text: `Collected ${formatCents(collectedCents)} of ${formatCents(expectedCents)} expected` },
  ];
  if (floorCents > 0) {
    const pct = Math.round((expectedCents / floorCents) * 100);
    const gap = expectedCents - floorCents;
    lines.push({
      text: gap >= 0 ? `Expected covers your floor: ${pct}%` : `Expected is ${formatCents(-gap)} short of your floor (${pct}%)`,
      detail: `Your floor is ${formatCents(floorCents)} a month`,
      href: url("/life-vest"),
    });
  }
  return { title: `This month (${month})`, lines };
}
