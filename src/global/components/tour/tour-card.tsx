"use client";

import { Button } from "@mantine/core";
import { useEffect, useRef, type KeyboardEvent } from "react";
import type { TourStep } from "@/global/lib/tour";

type Props = {
  step: TourStep;
  index: number;
  total: number;
  onBack: () => void;
  onNext: () => void;
  onClose: () => void;
  /** Where the card sits; the overlay works that out. */
  className: string;
  style?: React.CSSProperties;
  /** Reports the card's size so the overlay can place it without covering its target. */
  onSize: (size: { width: number; height: number }) => void;
};

/**
 * The tour's card: title, text, "Step 2 of 10", Back / Next and a Skip that
 * is always there. Focus moves to it on every step and Tab stays inside it,
 * because the scrim blocks the page behind. Progress is words, not colour.
 */
export function TourCard({ step, index, total, onBack, onNext, onClose, className, style, onSize }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const isFirst = index === 0;
  const isLast = index === total - 1;

  useEffect(() => ref.current?.focus(), [step.id]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => onSize({ width: el.offsetWidth, height: el.offsetHeight }));
    observer.observe(el);
    return () => observer.disconnect();
  }, [onSize]);

  function keepFocusInside(e: KeyboardEvent) {
    if (e.key !== "Tab" || !ref.current) return;
    const items = ref.current.querySelectorAll<HTMLElement>("button:not(:disabled)");
    const first = items[0];
    const last = items[items.length - 1];
    const wrapTo = e.shiftKey && document.activeElement === first ? last : !e.shiftKey && document.activeElement === last ? first : null;
    if (!wrapTo) return;
    e.preventDefault();
    wrapTo.focus();
  }

  return (
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-title"
      aria-describedby="tour-body"
      tabIndex={-1}
      onKeyDown={keepFocusInside}
      className={`fixed z-[410] flex max-w-[calc(100vw-1.5rem)] flex-col gap-4 rounded-2xl border border-[var(--divider)] bg-[var(--field-bg)] p-5 text-[var(--text)] shadow-xl outline-none ${className}`}
      style={style}
    >
      <div aria-live="polite" className="flex flex-col gap-2">
        <h2 id="tour-title" className="font-display text-lg font-semibold">{step.title}</h2>
        <p id="tour-body" className="text-sm leading-relaxed text-[var(--text-muted)]">{step.body}</p>
      </div>
      <p className="text-sm text-[var(--text-muted)]">Step {index + 1} of {total}</p>
      <div className="flex items-center justify-between gap-2">
        {isLast ? <span /> : <Button variant="subtle" color="ink" onClick={onClose}>Skip tour</Button>}
        <div className="flex gap-2">
          {!isFirst && <Button variant="light" color="ink" onClick={onBack}>Back</Button>}
          <Button onClick={isLast ? onClose : onNext}>{isLast ? "Get started" : "Next"}</Button>
        </div>
      </div>
    </div>
  );
}
