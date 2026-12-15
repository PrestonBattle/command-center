import { GlassPanel } from "@/global/components/glass/glass-panel";
import { PrintButton, ReportSection, ReportTable } from "@/global/components/report";

/**
 * The report building blocks with sample rows. ReportLayout itself renders
 * the page's <h1>, so see it at /reports/monthly instead.
 */
export function ReportShowcase() {
  return (
    <GlassPanel title="Report pieces" description="ReportSection, ReportTable and PrintButton (opens the print window).">
      <ReportSection title="Payments by client" description="Expected against received this month.">
        <ReportTable
          caption="Sample payments by client"
          columns={[{ label: "Client" }, { label: "Expected", align: "right" }, { label: "Received", align: "right" }, { label: "Status" }]}
          rows={[
            ["Acme Dental", "$1,200", "$1,200", "Paid"],
            ["Northline Studio", "$850", "$0", "Overdue"],
          ]}
          totals={["Total", "$2,050", "$1,200", ""]}
        />
      </ReportSection>
      <PrintButton />
    </GlassPanel>
  );
}
