import { z } from "zod";
import { blankToUndefined, isoDateField, optionalMoney, positiveMoney, requiredText } from "@/global/lib/schemas/fields";
import type { ExpenseScope, PaymentFrequency, PurchaseRow } from "@/global/types/supabase/types";
import { centsToDollars } from "@/global/lib/money";
import { defaultSpreadMonths } from "@/global/lib/purchases";

/** Lengths offered as one tap. Anything else goes in "Other". */
export const TERM_PRESETS = ["6", "12", "36"] as const;

/** When financing ends: a preset, a typed number of months, or only when marked paid off. */
export const TERM_OPTIONS = [
  ...TERM_PRESETS.map((value) => ({ value, label: `${value} months` })),
  { value: "other", label: "Other" },
  { value: "open", label: "When I mark it paid off" },
] as const;

export type TermChoice = (typeof TERM_OPTIONS)[number]["value"];

/** Longest term accepted, in months. Matches the check in the database. */
const MAX_TERM = 120;

/** Add or edit a purchase. Shared by the dialog and the server action. */
export const purchaseSchema = z
  .object({
    scope: z.enum(["personal", "business"]),
    label: requiredText(60),
    amount: positiveMoney,
    starts_on: isoDateField,
    plan: z.enum(["full", "financed"]),
    /** Paid in full: "1" = that month only, "2" = split with the next. */
    spread: z.enum(["1", "2"]),
    frequency: z.enum(["monthly", "biweekly"]),
    payment: optionalMoney,
    term: z.enum(["6", "12", "36", "other", "open"]),
    /** Months, when `term` is "other". */
    term_other: z.preprocess(
      blankToUndefined,
      z.coerce
        .number({ error: "Enter a number of months" })
        .int("Whole months only")
        .min(1, "At least 1 month")
        .max(MAX_TERM, `At most ${MAX_TERM} months`)
        .optional(),
    ),
  })
  .superRefine((v, ctx) => {
    if (v.plan !== "financed") return;
    const message = !v.payment ? "Enter what you pay each time" : v.payment > v.amount ? "That's more than the whole price" : null;
    if (message) ctx.addIssue({ code: "custom", path: ["payment"], message });
    if (v.term === "other" && !v.term_other) ctx.addIssue({ code: "custom", path: ["term_other"], message: "Enter a number of months" });
  });

export type Purchase = z.output<typeof purchaseSchema>;

/** Form values: dollars as typed, choices as strings. */
export type PurchaseFormValues = {
  scope: ExpenseScope;
  label: string;
  amount: number | string;
  starts_on: string;
  plan: "full" | "financed";
  spread: "1" | "2";
  frequency: PaymentFrequency;
  payment: number | string;
  term: TermChoice;
  term_other: number | string;
};

/** The chosen term in months, or null for no set end. */
function termMonths({ term, term_other }: Purchase): number | null {
  if (term === "open") return null;
  return term === "other" ? (term_other ?? null) : Number(term);
}

/** A saved term as the form's choice. */
function termValues(months: number | null): Pick<PurchaseFormValues, "term" | "term_other"> {
  if (months === null) return { term: "open", term_other: "" };
  const preset = TERM_PRESETS.find((t) => Number(t) === months);
  return preset ? { term: preset, term_other: "" } : { term: "other", term_other: months };
}

/** The columns a validated purchase sets. Clears whatever its plan doesn't use, so switching plans leaves nothing behind. */
export function toPurchaseColumns(p: Purchase) {
  const financed = p.plan === "financed";
  return {
    scope: p.scope,
    label: p.label,
    amount_cents: p.amount,
    starts_on: p.starts_on,
    spread_months: financed || p.spread === "1" ? (1 as const) : (2 as const),
    payment_frequency: financed ? p.frequency : null,
    payment_cents: financed ? (p.payment ?? null) : null,
    term_months: financed ? termMonths(p) : null,
    // Switching a paid-off plan to paid in full can't keep the paid-off date.
    ...(financed ? {} : { paid_off_on: null }),
  };
}

/** A blank purchase dated today, carrying over if it's past the 15th. */
export function newPurchaseValues(today: string): PurchaseFormValues {
  return {
    scope: "business",
    label: "",
    amount: "",
    starts_on: today,
    plan: "full",
    spread: `${defaultSpreadMonths(today)}`,
    frequency: "monthly",
    payment: "",
    // A set end by default: an open one is easy to forget.
    term: "12",
    term_other: "",
  };
}

/** A saved purchase as form values, for editing. */
export function toPurchaseValues(p: PurchaseRow): PurchaseFormValues {
  return {
    scope: p.scope,
    label: p.label,
    amount: centsToDollars(p.amount_cents),
    starts_on: p.starts_on,
    plan: p.payment_frequency ? "financed" : "full",
    spread: p.spread_months === 2 ? "2" : "1",
    frequency: p.payment_frequency ?? "monthly",
    payment: p.payment_cents ? centsToDollars(p.payment_cents) : "",
    ...termValues(p.payment_frequency ? p.term_months : 12),
  };
}
