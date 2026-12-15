import { ReportSection, ReportTable } from "@/global/components/report";
import { formatShortDate } from "@/global/lib/dates";
import { formatCents } from "@/global/lib/money";
import type { Statement } from "../_lib/statement";

const money = { align: "right" } as const;

/**
 * The statement body: written to the client, so it holds only what's
 * between the two businesses. A server section: nothing here is interactive.
 */
export async function StatementSections({ statementPromise }: { statementPromise: Promise<Statement> }) {
  const s = await statementPromise;

  return (
    <>
      <ReportSection title="Services">
        <ReportTable
          caption="Services in this period"
          columns={[{ label: "Service" }, { label: "Billed" }, { label: "Dates" }, { label: "Amount", ...money }]}
          rows={s.services.map((v) => [
            v.name,
            v.interval,
            v.endedOn ? `${formatShortDate(v.startedOn)} – ${formatShortDate(v.endedOn)}` : `Since ${formatShortDate(v.startedOn)}`,
            formatCents(v.amountCents),
          ])}
          emptyText="No services in this period."
        />
      </ReportSection>

      <ReportSection title="Payments received">
        <ReportTable
          caption="Payments received in this period"
          columns={[{ label: "Date" }, { label: "For" }, { label: "Amount", ...money }]}
          rows={s.payments.map((p) => [formatShortDate(p.paidOn), p.description, formatCents(p.amountCents)])}
          totals={["Total received", "", formatCents(s.paidCents)]}
          emptyText="No payments received in this period."
        />
      </ReportSection>

      <ReportSection title="Outstanding" description="Payments due in this period that haven't been received yet.">
        <ReportTable
          caption="Outstanding payments"
          columns={[{ label: "Due" }, { label: "For" }, { label: "Amount", ...money }]}
          rows={s.outstanding.map((o) => [formatShortDate(o.dueOn), o.description, formatCents(o.amountCents)])}
          totals={["Total outstanding", "", formatCents(s.outstandingCents)]}
          emptyText="Nothing outstanding. Thank you!"
        />
      </ReportSection>
    </>
  );
}
