import type { FeedbackInput } from "./schemas/feedback";

/** Who sent it and from where: the facts that make a report actionable. */
export type FeedbackSender = { email: string; page: string };

/** The email we send ourselves for one piece of feedback. Plain text only. */
export type FeedbackEmail = { subject: string; text: string; replyTo: string };

const KIND_LABEL: Record<FeedbackInput["kind"], string> = {
  bug: "Bug",
  feature: "Feature idea",
};

/**
 * Turns a submitted form into the email we receive. Pure so it can be tested.
 * Plain text, never HTML: a message is untrusted input, and text can't inject
 * markup. The subject starts with the first line of the message so the inbox
 * reads like a list of reports; newlines are removed because a subject is one line.
 */
export function buildFeedbackEmail(input: FeedbackInput, sender: FeedbackSender): FeedbackEmail {
  const firstLine = input.message.split(/\r?\n/)[0].trim();
  const preview = firstLine.length > 60 ? `${firstLine.slice(0, 57)}...` : firstLine;
  const text = [
    input.message,
    "",
    "---",
    `Type: ${KIND_LABEL[input.kind]}`,
    `From: ${sender.email}`,
    `Page: ${sender.page || "unknown"}`,
  ].join("\n");
  return { subject: `[${KIND_LABEL[input.kind]}] ${preview}`, text, replyTo: sender.email };
}
