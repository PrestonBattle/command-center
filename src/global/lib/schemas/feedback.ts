import { z } from "zod";
import { requiredText } from "./fields";

/** What a person can send us: something broken, or something they wish existed. */
export const FEEDBACK_KINDS = [
  { value: "bug", label: "Bug" },
  { value: "feature", label: "Feature idea" },
] as const;

/** The longest message we accept. Plenty for a bug report, small enough to read. */
export const FEEDBACK_MAX_LENGTH = 2000;

/**
 * The bug / feature request form. Shared by the dialog (client validation)
 * and the `sendFeedback` action (server validation).
 */
export const feedbackSchema = z.object({
  kind: z.enum(["bug", "feature"]),
  message: requiredText(FEEDBACK_MAX_LENGTH),
  /** The page they were on, so "it broke here" has a place. Added by the browser, not typed. */
  page: z.string().trim().max(200),
});

export type FeedbackFormValues = z.input<typeof feedbackSchema>;
export type FeedbackInput = z.output<typeof feedbackSchema>;
