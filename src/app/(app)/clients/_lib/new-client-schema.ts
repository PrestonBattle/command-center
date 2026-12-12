import { z } from "zod";
import { billingDay, intervalMonths, optionalEmail, optionalMoney, requiredText } from "@/global/lib/schemas/fields";

/**
 * "Add a client": a name, an optional email, and an optional retainer (a
 * regular amount they pay on a schedule). With the retainer switched off the
 * client is created with no service; with it on, the amount is required.
 */
export const newClientSchema = z
  .object({
    name: requiredText(120),
    email: optionalEmail,
    retainer: z.boolean(),
    amount: optionalMoney,
    interval_months: intervalMonths,
    /** Day of the month they pay; blank means "already paid today, bill from now". */
    billing_day: billingDay,
  })
  .superRefine((v, ctx) => {
    if (v.retainer && !v.amount) ctx.addIssue({ code: "custom", path: ["amount"], message: "Enter what they pay" });
  });

/** Form values as the inputs hold them. */
export type NewClientFormValues = {
  name: string;
  email: string;
  retainer: boolean;
  amount: number | string;
  interval_months: string;
  billing_day: number | string;
};

/** A blank "Add client" form: retainer on, since most clients have one. */
export const EMPTY_NEW_CLIENT: NewClientFormValues = {
  name: "",
  email: "",
  retainer: true,
  amount: "",
  interval_months: "1",
  billing_day: "",
};
