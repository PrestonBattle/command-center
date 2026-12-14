"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { useActionForm } from "@/global/hooks/use-action-form";
import type { ActionResult } from "@/global/lib/action-result";
import { feedbackSchema, type FeedbackFormValues } from "@/global/lib/schemas/feedback";

/**
 * State for the bug / feature request form: the form itself plus whether it
 * has been sent. The page the person is on is captured when the form opens
 * and sent with the message, so a report says where it happened.
 *
 * @param action The server action that delivers the message.
 */
export function useFeedbackForm(action: (values: FeedbackFormValues) => Promise<ActionResult>) {
  const page = usePathname();
  const [sent, setSent] = useState(false);
  const { form, onSubmit, pending, formError } = useActionForm<FeedbackFormValues>({
    schema: feedbackSchema,
    action,
    initialValues: { kind: "bug", message: "", page },
    onSuccess: () => setSent(true),
  });
  return { form, onSubmit, pending, formError, sent };
}
