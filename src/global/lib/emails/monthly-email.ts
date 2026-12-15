import { formatMonth, formatShortDate, monthParam, type YearMonth } from "../dates";
import { formatCents } from "../money";
import { renderEmail, type EmailLine, type EmailSection, type RenderedEmail } from "./render-email";

/** What the monthly email needs, already worked out (see `monthlyEmailInput`). */
export type MonthlyEmailInput = {
  businessName: string;
  firstName?: string | null;
  /** The month that just ended. */
  month: YearMonth;
  /** The monthly report's figures (the same shape `buildMonthlyReport` returns). */
  report: {
    expectedCents: number;
    receivedCents: number;
    collectedPercent: number | null;
    floorCents: number;
    vsFloorCents: number;
    assumedCount: number;
    oneOffs: { paidOn: string; clientName: string; amountCents: number }[];
    leadsWon: { name: string; monthlyCents: number | null }[];
    leadsNew: number;
  };
  /** Payments from that month marked "didn't arrive". */
  unpaid: { clientName: string; serviceName: string; amountCents: number; dueOn: string }[];
  /** The app's address, no trailing slash. */
  appUrl: string;
  unsubscribeUrl?: string;
};

/**
 * The email on the 1st: last month in a few lines, with a link to the full
 * printable monthly report. Sections with nothing in them are left out.
 */
export function buildMonthlyEmail(input: MonthlyEmailInput): RenderedEmail {
  const { businessName, firstName, month, report, appUrl } = input;
  const url = (path: string) => `${appUrl}${path}`;
  const label = formatMonth(month);
  const sections: EmailSection[] = [moneySection(input)];

  if (report.oneOffs.length > 0) {
    sections.push({
      title: "One-off payments",
      lines: report.oneOffs.map((o) => ({ text: `${o.clientName}: ${formatCents(o.amountCents)}`, detail: `Paid ${formatShortDate(o.paidOn)}` })),
    });
  }
  if (input.unpaid.length > 0) {
    sections.push({
      title: "Didn't arrive",
      lines: input.unpaid.map((u) => ({ text: `${u.clientName} · ${u.serviceName}: ${formatCents(u.amountCents)}`, detail: `Was due ${formatShortDate(u.dueOn)}` })),
      action: { label: "See them on Money", href: url(`/money?month=${monthParam(month)}`) },
    });
  }
  sections.push(leadsSection(input));

  return renderEmail({
    subject: `${label} at ${businessName}: ${formatCents(report.receivedCents)} collected`,
    preheader: `${formatCents(report.receivedCents)} of ${formatCents(report.expectedCents)} expected came in.`,
    heading: `${label} at ${businessName}`,
    intro: `${firstName ? `Hi ${firstName}. ` : ""}Here's how ${label} went.`,
    sections,
    cta: { label: "See the full report", href: url(`/reports/monthly?month=${monthParam(month)}`) },
    footer: {
      reason: `You get this on the 1st of each month because monthly reports are on for ${businessName}.`,
      settingsUrl: url("/settings?tab=notifications"),
      unsubscribeUrl: input.unsubscribeUrl,
    },
  });
}

function moneySection({ report }: MonthlyEmailInput): EmailSection {
  const pct = report.collectedPercent === null ? "" : ` (${report.collectedPercent}%)`;
  const lines: EmailLine[] = [
    { text: `Collected ${formatCents(report.receivedCents)} of ${formatCents(report.expectedCents)} expected${pct}` },
  ];
  if (report.floorCents > 0) {
    const gap = formatCents(Math.abs(report.vsFloorCents));
    lines.push({
      text: report.vsFloorCents >= 0 ? `${gap} above your floor` : `${gap} below your floor`,
      detail: `Your floor is ${formatCents(report.floorCents)} a month`,
    });
  }
  if (report.assumedCount > 0) {
    const n = report.assumedCount;
    lines.push({ text: `${n} ${n === 1 ? "payment was" : "payments were"} counted as paid on the due date, not confirmed` });
  }
  return { title: "Money in", lines };
}

function leadsSection({ report }: MonthlyEmailInput): EmailSection {
  const won = report.leadsWon.length;
  const lines: EmailLine[] = report.leadsWon.map((l) => ({
    text: `Won: ${l.name}`,
    detail: l.monthlyCents ? `${formatCents(l.monthlyCents)} a month` : undefined,
  }));
  return {
    title: "Leads",
    intro: `${report.leadsNew} new, ${won} won.`,
    lines,
  };
}
