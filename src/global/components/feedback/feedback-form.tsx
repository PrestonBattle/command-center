"use client";

import { Button, SegmentedControl, Textarea } from "@mantine/core";
import { Callout } from "@/global/components/layout";
import { useFeedbackForm } from "@/global/hooks/use-feedback-form";
import type { ActionResult } from "@/global/lib/action-result";
import { FEEDBACK_KINDS, FEEDBACK_MAX_LENGTH, type FeedbackFormValues } from "@/global/lib/schemas/feedback";

type Props = {
  action: (values: FeedbackFormValues) => Promise<ActionResult>;
  onClose: () => void;
};

/**
 * The inside of the feedback dialog: pick Bug or Feature idea, say what
 * happened, send. After sending it swaps to a thank-you so the person knows
 * it went. Mounted only while the dialog is open, so it starts fresh each time.
 */
export function FeedbackForm({ action, onClose }: Props) {
  const { form, onSubmit, pending, formError, sent } = useFeedbackForm(action);
  const kind = form.getValues().kind;

  if (sent) {
    return (
      <div className="flex flex-col gap-4" role="status">
        <p className="text-sm">Thank you. We read every message, and we&apos;ll reply by email if we need more.</p>
        <Button className="self-end" onClick={onClose}>Done</Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <SegmentedControl
        aria-label="What are you sending?"
        data={FEEDBACK_KINDS.map((k) => ({ value: k.value, label: k.label }))}
        key={form.key("kind")}
        {...form.getInputProps("kind")}
      />
      <Textarea
        label={kind === "bug" ? "What went wrong?" : "What would you like to see?"}
        description={kind === "bug" ? "What you did, what you expected, and what happened instead." : "The problem it would solve for you."}
        autosize
        minRows={4}
        maxRows={10}
        maxLength={FEEDBACK_MAX_LENGTH}
        data-autofocus
        key={form.key("message")}
        {...form.getInputProps("message")}
      />
      {formError && <Callout tone="bad" role="alert" title={formError} />}
      <div className="flex justify-end gap-2">
        <Button variant="subtle" color="ink" onClick={onClose}>Cancel</Button>
        <Button type="submit" loading={pending}>Send</Button>
      </div>
    </form>
  );
}
