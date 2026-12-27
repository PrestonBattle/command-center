import { ReportSection, ReportTable } from "@/global/components/report";
import { formatCents } from "@/global/lib/money";
import type { CostLine, LifeVestReport } from "../_lib/life-vest-report";
import { FloorFigures } from "./floor-figures";

const money = { align: "right" } as const;
const costRows = (lines: CostLine[]) => lines.map((l) => [l.label, formatCents(l.monthlyCents)]);

/** The report's body. A server section: nothing in a report is interactive. */
export async function LifeVestReportSections({ reportPromise }: { reportPromise: Promise<LifeVestReport> }) {
  const report = await reportPromise;
  const { floor, withoutBiggest } = report;

  return (
    <>
      <ReportSection
        title="Your floor"
        description={`What the business must bring in each month to cover life, the business and taxes.${report.coverage.isEstimate ? " Revenue is the estimate from setup until clients are added." : ""}`}
      >
        <FloorFigures report={report} />
        <ReportTable
          caption="How the floor is made up"
          columns={[{ label: "Part" }, { label: "Per month", ...money }]}
          rows={[
            ["Personal costs", formatCents(floor.personalCents)],
            [`Taxes on that (${report.taxPercent}%)`, formatCents(floor.taxCents)],
            ["Business costs", formatCents(floor.businessCents)],
          ]}
          totals={["Floor", formatCents(floor.floorCents)]}
        />
      </ReportSection>

      <ReportSection
        title="Biggest-client risk"
        description={
          withoutBiggest
            ? `Without ${withoutBiggest.name}, revenue would cover ${withoutBiggest.percent}% of the floor (${formatCents(Math.abs(withoutBiggest.gapCents))} ${withoutBiggest.gapCents >= 0 ? "above" : "below"}).`
            : undefined
        }
      >
        <ReportTable
          caption="Top clients by monthly revenue"
          columns={[{ label: "Client" }, { label: "Per month", ...money }, { label: "Share of revenue", ...money }]}
          rows={report.topClients.map((c) => [c.name, formatCents(c.monthlyCents), `${c.sharePercent}%`])}
          emptyText="No recurring clients yet."
        />
      </ReportSection>

      <ReportSection title="This month's costs" description="Every cost behind the floor, including ones you added yourself and any purchases that count this month.">
        <ReportTable
          caption="Personal costs"
          columns={[{ label: "Personal" }, { label: "Per month", ...money }]}
          rows={costRows(report.personal)}
          totals={["Total", formatCents(floor.personalCents)]}
          emptyText="No personal costs entered."
        />
        <ReportTable
          caption="Business costs"
          columns={[{ label: "Business" }, { label: "Per month", ...money }]}
          rows={costRows(report.business)}
          totals={["Total", formatCents(floor.businessCents)]}
          emptyText="No business costs entered."
        />
      </ReportSection>
    </>
  );
}
