"use client";

import { Button, Modal } from "@mantine/core";
import { useEffect } from "react";
import { useTourSteps } from "@/global/hooks/use-tour-steps";
import { TourStepIcon } from "./tour-step-icon";

type Props = { opened: boolean; onClose: () => void };

/**
 * The app tour: one short step at a time, with Back / Next and a Skip that is
 * always there. A Mantine Modal, so focus is trapped, Escape closes it and
 * focus returns to whatever opened it. "Step 2 of 6" is text, so progress
 * never depends on the dots' colour.
 */
export function TourDialog({ opened, onClose }: Props) {
  const { index, step, total, isFirst, isLast, next, back, restart } = useTourSteps();

  // Replaying starts from the first screen, not wherever it was left.
  useEffect(() => {
    if (opened) restart();
  }, [opened, restart]);

  return (
    <Modal opened={opened} onClose={onClose} title="App tour" centered size="md" closeButtonProps={{ "aria-label": "Close the tour" }}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-col items-start gap-3">
          <TourStepIcon icon={step.icon} />
          <div aria-live="polite" className="flex flex-col gap-2">
            <h2 className="font-display text-xl font-semibold">{step.title}</h2>
            <p className="text-sm leading-relaxed text-[var(--text-muted)]">{step.body}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-sm text-[var(--text-muted)]">Step {index + 1} of {total}</p>
          <span aria-hidden className="flex gap-1">
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className={`size-1.5 rounded-full ${i === index ? "bg-[var(--accent)]" : "bg-[var(--divider)]"}`} />
            ))}
          </span>
        </div>
        <div className="flex items-center justify-between gap-2">
          {isLast ? <span /> : <Button variant="subtle" color="ink" onClick={onClose}>Skip tour</Button>}
          <div className="flex gap-2">
            {!isFirst && <Button variant="light" color="ink" onClick={back}>Back</Button>}
            <Button onClick={isLast ? onClose : next}>{isLast ? "Get started" : "Next"}</Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
