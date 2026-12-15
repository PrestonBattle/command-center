import { ReportSection, ReportTable } from "@/global/components/report";
import { formatShortDate } from "@/global/lib/dates";
import { formatCents } from "@/global/lib/money";
import type { MonthlyReportView } from "../_server/queries";
import { SummaryFigures } from "./summary-figures";

const money = { align: "right" } as const;

/**
 * The report's body once the month has loaded. A server section: nothing in
 * a report is interactive, so no JavaScript is sent for it.
 */
export async function MonthlyReportSections({ viewPromise }: { viewPromise: Promise<MonthlyReportView> }) {
  const { report, earlier } = await viewPromise;

  return (
    <>
      <ReportSection title="Summary" description="Received is money actually paid this month, at the amount paid, one-off payments included.">
        <SummaryFigures report={report} />
        {report.assumedCount > 0 && (
          <p className="mt-3 text-sm text-[var(--text-muted)]">
            {report.assumedCount} {report.assumedCount === 1 ? "payment is" : "payments are"} counted as received because the due date passed and no one marked {report.assumedCount === 1 ? "it" : "them"} as missed.
          </p>
        )}
      </ReportSection>

      <ReportSection title="Payments by client">
        <ReportTable
          caption="Expected and received by client"
          columns={[{ label: "Client" }, { label: "Expected", ...money }, { label: "Received", ...money }, { label: "Status" }]}
          rows={report.clients.map((c) => [c.clientName, formatCents(c.expectedCents), formatCents(c.receivedCents), c.status])}
          totals={["Total", formatCents(report.expectedCents), formatCents(report.receivedCents), ""]}
          emptyText="No payments were expected or received this month."
        />
      </ReportSection>

      {report.oneOffs.length > 0 && (
        <ReportSection title="One-off payments">
          <ReportTable
            caption="One-off payments received"
            columns={[{ label: "Date" }, { label: "Client" }, { label: "Amount", ...money }]}
            rows={report.oneOffs.map((o) => [formatShortDate(o.paidOn), o.clientName, formatCents(o.amountCents)])}
          />
        </ReportSection>
      )}

      {earlier.length > 0 && (
        <ReportSection title="Still owed from earlier months">
          <ReportTable
            caption="Unpaid payments from earlier months"
            columns={[{ label: "Due" }, { label: "Client" }, { label: "Service" }, { label: "Amount", ...money }]}
            rows={earlier.map((e) => [formatShortDate(e.dueOn), e.clientName, e.serviceName, formatCents(e.amountCents)])}
            totals={["Total", "", "", formatCents(earlier.reduce((t, e) => t + e.amountCents, 0))]}
          />
        </ReportSection>
      )}

      <ReportSection title="Leads" description={`${report.leadsNew} new this month · ${report.leadsWon.length} won`}>
        <ReportTable
          caption="Leads won this month"
          columns={[{ label: "Won" }, { label: "Estimated monthly", ...money }]}
          rows={report.leadsWon.map((l) => [l.name, l.monthlyCents === null ? "—" : formatCents(l.monthlyCents)])}
          emptyText="No leads won this month."
        />
      </ReportSection>
    </>
  );
}
