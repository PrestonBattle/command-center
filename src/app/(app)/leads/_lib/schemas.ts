import { z } from "zod";
import { optionalEmail, optionalMoney, optionalText, requiredText } from "@/global/lib/schemas/fields";

export const leadIdSchema = z.uuid("Unknown lead");

/** The source picker's value for "Somewhere new…". */
export const NEW_SOURCE = "new";

const leadFields = z.object({
  name: requiredText(120),
  contact_name: optionalText(80),
  email: optionalEmail,
  phone: optionalText(30),
  /** What they'd pay per month, in cents, if they sign. */
  estimated_monthly: optionalMoney,
  /** A saved source's id, NEW_SOURCE, or blank for none. */
  source_id: z.union([z.literal(""), z.literal(NEW_SOURCE), z.uuid("Unknown source")]),
  /** The new source's name, when source_id is NEW_SOURCE. */
  new_source: optionalText(60),
});

/** "Somewhere new…" needs a name. Zod 4 can't extend a refined object, hence the shared check. */
function requireNewSourceName(lead: { source_id: string; new_source?: string }, ctx: z.RefinementCtx) {
  if (lead.source_id === NEW_SOURCE && !lead.new_source) {
    ctx.addIssue({ code: "custom", path: ["new_source"], message: "Name the new source" });
  }
}

/** A new lead. Only the name is required. */
export const leadSchema = leadFields.superRefine(requireNewSourceName);

export type LeadFormValues = {
  name: string;
  contact_name: string;
  email: string;
  phone: string;
  estimated_monthly: number | string;
  source_id: string;
  new_source: string;
};

/** An edited lead: the same fields as a new one, plus which lead. */
export const leadUpdateSchema = leadFields.extend({ leadId: leadIdSchema }).superRefine(requireNewSourceName);

export const moveSchema = z.object({
  leadId: leadIdSchema,
  stage: z.enum(["new", "contacted", "proposal", "won", "lost"]),
});
