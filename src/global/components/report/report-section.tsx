import type { ReactNode } from "react";

type ReportSectionProps = {
  title: string;
  /** One line under the heading: what the numbers mean. */
  description?: string;
  /**
   * Let a long section (a 12-row table) run across a page break instead of
   * jumping whole to the next page and leaving a mostly blank one. Rows
   * still never split.
   */
  breakable?: boolean;
  children: ReactNode;
};

/** A titled part of a report. Kept on one page when printed, where it fits. */
export function ReportSection({ title, description, breakable = false, children }: ReportSectionProps) {
  return (
    <section className={`report-section ${breakable ? "report-section--breakable" : ""} flex flex-col gap-3`}>
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-xl font-bold">{title}</h2>
        {description && <p className="text-sm text-[var(--text-muted)]">{description}</p>}
      </div>
      {children}
    </section>
  );
}
