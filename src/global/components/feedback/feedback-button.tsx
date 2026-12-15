"use client";

import { useState } from "react";
import { Modal } from "@mantine/core";
import { IconMessageReport } from "@tabler/icons-react";
import { NAV_ACTION_CLASS } from "@/global/components/nav/nav-item-class";
import type { ActionResult } from "@/global/lib/action-result";
import type { FeedbackFormValues } from "@/global/lib/schemas/feedback";
import { FeedbackForm } from "./feedback-form";

/**
 * "Report a bug or idea" in the sidebar's quiet-action style. Opens a dialog
 * that emails the message to support. The action is passed in (the app's
 * `sendFeedback`) because global components don't import from `app/`.
 */
export function FeedbackButton({ action }: { action: (values: FeedbackFormValues) => Promise<ActionResult> }) {
  const [opened, setOpened] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpened(true)} className={`${NAV_ACTION_CLASS} hover:text-[var(--text)]`}>
        <IconMessageReport size={18} stroke={1.6} aria-hidden className="shrink-0" />
        Report a bug or idea
      </button>
      <Modal opened={opened} onClose={() => setOpened(false)} title="Report a bug or request a feature" centered>
        <FeedbackForm action={action} onClose={() => setOpened(false)} />
      </Modal>
    </>
  );
}
