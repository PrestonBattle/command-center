import { ButtonLink } from "@/global/components/button-link";
import { GlassPanel } from "@/global/components/glass/glass-panel";
import { IconFileText } from "@tabler/icons-react";
import { PageHeader } from "@/global/components/layout";
import { REPORTS } from "./_lib/report-list";

/** Every report, each one a page you can print, save as a PDF or download as CSV. */
export default function ReportsPage() {
  return (
    <>
      <PageHeader title="Reports" icon={<IconFileText size={20} stroke={1.6} />} description="Printable summaries to keep, share with your accountant, or save as a PDF." />
      <ul className="grid gap-4 md:grid-cols-2">
        {REPORTS.map((r) => (
          <li key={r.href}>
            <GlassPanel title={r.title} description={r.description} className="h-full">
              <ButtonLink href={r.href} className="self-start" aria-label={r.actionLabel ? undefined : `Open ${r.title}`}>
                {r.actionLabel ?? "Open"}
              </ButtonLink>
            </GlassPanel>
          </li>
        ))}
      </ul>
    </>
  );
}
