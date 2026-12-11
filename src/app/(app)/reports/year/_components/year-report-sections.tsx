import { ReportSection, ReportTable } from "@/global/components/report";
import { formatMonth, formatShortDate } from "@/global/lib/dates";
import { formatCents } from "@/global/lib/money";
import type { YearReport } from "../_lib/year-report";
import { YearSummaryFigures } from "./year-summary-figures";

const money = { align: "right" } as const;

/** "$1,200 above" / "$300 below": words, not colour alone. */
function vsFloor(cents: number | null): string {
  if (cents === null) return "—";
  return `${formatCents(Math.abs(cents))} ${cents >= 0 ? "above" : "below"}`;
}

/** The year summary's body once loaded. A server section: nothing here is interactive. */
export async function YearReportSections({ reportPromise }: { reportPromise: Promise<YearReport> }) {
  const report = await reportPromise;

  return (
    <>
      <ReportSection
        title="Summary"
        description="Received is money actually paid, by the date it was paid, one-off payments included. Past floors aren't stored, so every month is compared with today's floor."
      >
        <YearSummaryFigures report={report} />
      </ReportSection>

      <ReportSection title="Revenue by month" breakable>
        <ReportTable
          caption={`Revenue by month, ${report.year}`}
          columns={[{ label: "Month" }, { label: "Recurring", ...money }, { label: "One-off", ...money }, { label: "Received", ...money }, { label: "Vs today's floor", ...money }]}
          rows={report.months.map((m) => [
            formatMonth({ year: report.year, month: m.month }),
            formatCents(m.recurringCents),
            formatCents(m.oneOffCents),
            formatCents(m.receivedCents),
            vsFloor(m.vsFloorCents),
          ])}
          totals={["Total", formatCents(report.recurringCents), formatCents(report.oneOffCents), formatCents(report.totalCents), ""]}
        />
      </ReportSection>

      <ReportSection title="Revenue by client" breakable>
        <ReportTable
          caption={`Revenue by client, ${report.year}`}
          columns={[{ label: "Client" }, { label: "Received", ...money }, { label: "Share", ...money }]}
          rows={report.clients.map((c) => [c.clientName, formatCents(c.receivedCents), `${c.sharePercent.toFixed(1)}%`])}
          totals={["Total", formatCents(report.totalCents), report.totalCents > 0 ? "100%" : ""]}
          emptyText="Nothing was received this year."
        />
      </ReportSection>

      {report.oneOffs.length > 0 && (
        <ReportSection title="One-off payments">
          <ReportTable
            caption={`One-off payments, ${report.year}`}
            columns={[{ label: "Date" }, { label: "Client" }, { label: "Amount", ...money }]}
            rows={report.oneOffs.map((o) => [formatShortDate(o.paidOn), o.clientName, formatCents(o.amountCents)])}
            totals={["Total", "", formatCents(report.oneOffCents)]}
          />
        </ReportSection>
      )}
    </>
  );
}
