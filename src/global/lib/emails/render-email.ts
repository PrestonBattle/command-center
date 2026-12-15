import { EMAIL_COLORS as C, escapeHtml as e } from "./email-html";

/** One line in a section: what it says, an optional second line, and where it leads. */
export type EmailLine = { text: string; detail?: string; href?: string };

/** A titled block of lines, with an optional link under it. */
export type EmailSection = {
  title: string;
  intro?: string;
  lines: EmailLine[];
  action?: { label: string; href: string };
};

/**
 * Everything an email says, once. `renderEmail` turns it into both the
 * plain-text and the HTML version, so the two can never say different things.
 */
export type EmailContent = {
  subject: string;
  /** The grey line inboxes show after the subject. */
  preheader: string;
  heading: string;
  intro: string;
  sections: EmailSection[];
  /** The one big button. */
  cta: { label: string; href: string };
  footer: { reason: string; settingsUrl: string; unsubscribeUrl?: string };
};

/** A ready-to-send email. */
export type RenderedEmail = { subject: string; text: string; html: string };

/** Renders an email's content as plain text and as simple, inline-styled HTML. */
export function renderEmail(content: EmailContent): RenderedEmail {
  return { subject: content.subject, text: toText(content), html: toHtml(content) };
}

function toText({ heading, intro, sections, cta, footer }: EmailContent): string {
  const out = [heading, "", intro, ""];
  for (const s of sections) {
    out.push(s.title.toUpperCase());
    if (s.intro) out.push(s.intro);
    for (const l of s.lines) out.push(`- ${l.text}${l.detail ? ` (${l.detail})` : ""}`);
    if (s.action) out.push(`${s.action.label}: ${s.action.href}`);
    out.push("");
  }
  out.push(`${cta.label}: ${cta.href}`, "", "--", footer.reason);
  out.push(`Email settings: ${footer.settingsUrl}`);
  if (footer.unsubscribeUrl) out.push(`Unsubscribe: ${footer.unsubscribeUrl}`);
  return out.join("\n");
}

const FONT = "-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif";

function toHtml({ preheader, heading, intro, sections, cta, footer }: EmailContent): string {
  const link = (label: string, href: string) => `<a href="${e(href)}" style="color:${C.link}">${e(label)}</a>`;
  const line = (l: EmailLine) => {
    const text = l.href ? link(l.text, l.href) : e(l.text);
    const detail = l.detail ? `<br><span style="color:${C.muted};font-size:14px">${e(l.detail)}</span>` : "";
    return `<li style="margin:0 0 10px">${text}${detail}</li>`;
  };
  const section = (s: EmailSection) =>
    [
      `<h2 style="margin:28px 0 8px;font-size:17px;color:${C.text}">${e(s.title)}</h2>`,
      s.intro ? `<p style="margin:0 0 10px;color:${C.muted}">${e(s.intro)}</p>` : "",
      s.lines.length ? `<ul style="margin:0;padding-left:20px">${s.lines.map(line).join("")}</ul>` : "",
      s.action ? `<p style="margin:8px 0 0">${link(s.action.label, s.action.href)}</p>` : "",
    ].join("");

  const unsubscribe = footer.unsubscribeUrl ? ` · ${link("Unsubscribe", footer.unsubscribeUrl)}` : "";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${e(heading)}</title></head>
<body style="margin:0;background:${C.page}">
<div style="display:none;max-height:0;overflow:hidden">${e(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.page}"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${C.card};border:1px solid ${C.border};border-radius:12px">
<tr><td style="padding:28px 24px;font-family:${FONT};font-size:16px;line-height:1.5;color:${C.text}">
<p style="margin:0 0 4px;font-size:13px;color:${C.muted}">Command Center</p>
<h1 style="margin:0 0 12px;font-size:22px">${e(heading)}</h1>
<p style="margin:0">${e(intro)}</p>
${sections.map(section).join("\n")}
<p style="margin:32px 0 0"><a href="${e(cta.href)}" style="display:inline-block;padding:12px 20px;background:${C.button};color:${C.buttonText};border-radius:999px;text-decoration:none;font-weight:600">${e(cta.label)}</a></p>
</td></tr></table>
<p style="max-width:560px;margin:16px auto 0;font-family:${FONT};font-size:13px;line-height:1.5;color:${C.muted}">${e(footer.reason)}<br>${link("Email settings", footer.settingsUrl)}${unsubscribe}</p>
</td></tr></table>
</body></html>`;
}
