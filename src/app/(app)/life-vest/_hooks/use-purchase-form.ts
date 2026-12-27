"use client";

import { useState } from "react";
import { useActionForm } from "@/global/hooks/use-action-form";
import type { ActionResult } from "@/global/lib/action-result";
import { defaultSpreadMonths } from "@/global/lib/purchases";
import { purchaseSchema, toPurchaseColumns, type PurchaseFormValues } from "../_lib/purchase-schema";
import { describePurchase } from "../_lib/purchase-text";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * The purchase dialog's form. Until someone picks which months to count, the
 * choice follows the date (after the 15th it carries over); once they've
 * picked, changing the date leaves their choice alone.
 */
export function usePurchaseForm(
  initialValues: PurchaseFormValues,
  action: (values: PurchaseFormValues) => Promise<ActionResult>,
  onSuccess: () => void,
) {
  const [picked, setPicked] = useState(initialValues.spread !== `${defaultSpreadMonths(initialValues.starts_on)}`);
  const { form, ...rest } = useActionForm<PurchaseFormValues>({ schema: purchaseSchema, action, initialValues, mode: "controlled", onSuccess });
  const values = form.getValues();
  const parsed = purchaseSchema.safeParse({ ...values, label: values.label || "Purchase" });

  return {
    form,
    ...rest,
    values,
    hasDate: ISO_DATE.test(values.starts_on),
    /** What saving would do, in words; null until there's enough to say. */
    summary: parsed.success ? describePurchase({ ...toPurchaseColumns(parsed.data), paid_off_on: null }) : null,
    setDate: (startsOn: string) => {
      form.setFieldValue("starts_on", startsOn);
      if (!picked && ISO_DATE.test(startsOn)) form.setFieldValue("spread", `${defaultSpreadMonths(startsOn)}`);
    },
    setSpread: (spread: "1" | "2") => {
      setPicked(true);
      form.setFieldValue("spread", spread);
    },
  };
}
