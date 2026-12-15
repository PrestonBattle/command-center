import type { ReactNode } from "react";
import { Button } from "@mantine/core";
import { IconDownload } from "@tabler/icons-react";
import { BackButton } from "@/global/components/back-button";
import { GlassPanel } from "@/global/components/glass/glass-panel";
import { PrintButton } from "./print-button";

type ReportLayoutProps = {
  /** The report's name, the page's one <h1>. */
  title: string;
  businessName: string;
  /** What it covers, e.g. "December 2026" or "Jan 1 – Mar 31, 2026". */
  period: string;
  /** Already formatted, e.g. "Dec 11, 2026". */
  generatedOn: string;
  /** The report's CSV route; omit for reports without one. */
  csvHref?: string;
  /** Screen-only controls beside the buttons, e.g. a month picker. */
  controls?: ReactNode;
  children: ReactNode;
};

/**
 * The frame of every report: a toolbar (back to Reports, controls, Download
 * PDF, Download CSV) that never prints, then a plain document header and the
 * report's sections. Print styles live in global/styles/print.css.
 */
export function ReportLayout({ title, businessName, period, generatedOn, csvHref, controls, children }: ReportLayoutProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="no-print flex flex-wrap items-start justify-between gap-4">
        <BackButton href="/reports" text="Reports" />
        <div className="flex flex-wrap items-start gap-3">
          {controls}
          {csvHref && (
            // A plain link, not Next's Link: it would try to prefetch a file.
            <Button component="a" href={csvHref} download variant="light" color="ink" leftSection={<IconDownload size={16} aria-hidden />}>
              Download CSV
            </Button>
          )}
          <PrintButton />
        </div>
      </div>
      {/* The usual card on screen; print.css strips it to plain paper. */}
      <GlassPanel padding="lg" className="report">
        <article className="flex flex-col gap-8">
          <header className="flex flex-col gap-1 border-b border-[var(--divider)] pb-6">
            <p className="text-sm font-semibold text-[var(--text-muted)]">{businessName}</p>
            <h1 className="font-display text-3xl font-bold leading-tight">{title}</h1>
            <p className="text-[var(--text-muted)]">
              {period} · Generated {generatedOn}
            </p>
          </header>
          {children}
        </article>
      </GlassPanel>
    </div>
  );
}
