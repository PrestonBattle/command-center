import { z } from "zod";
import { isoDateField, optionalMoney, positiveMoney, requiredText } from "@/global/lib/schemas/fields";
import type { ExpenseScope, PaymentFrequency, PurchaseRow } from "@/global/types/supabase/types";
import { centsToDollars } from "@/global/lib/money";
import { defaultSpreadMonths } from "@/global/lib/purchases";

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
  })
  .superRefine((v, ctx) => {
    if (v.plan !== "financed") return;
    const message = !v.payment ? "Enter what you pay each time" : v.payment > v.amount ? "That's more than the whole price" : null;
    if (message) ctx.addIssue({ code: "custom", path: ["payment"], message });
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
};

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
  };
}
