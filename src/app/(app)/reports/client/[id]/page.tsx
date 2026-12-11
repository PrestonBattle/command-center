import { ReportLayout } from "@/global/components/report";
import { SectionBoundary } from "@/global/components/section-boundary";
import { formatShortDate } from "@/global/lib/dates";
import { getClient } from "../../../clients/[id]/_server/queries";
import { getReportHeader } from "@/app/(app)/reports/_server/report-header";
import { StatementRangeForm } from "../_components/statement-range-form";
import { StatementSections } from "../_components/statement-sections";
import { StatementSkeleton } from "../_components/statement-skeleton";
import { rangeQuery } from "../_lib/statement-range";
import { getClientStatement, getStatementRange } from "../_server/queries";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ from?: string; to?: string }>;
};

/** A statement for one client and a date range, to print or send to them. */
export default async function ClientStatementPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { from, to } = await searchParams;
  const range = await getStatementRange(from, to);
  const statementPromise = getClientStatement(id, range);
  statementPromise.catch(() => {});
  // Awaited like the client page: the name is the title, and a client that
  // isn't this org's is a 404 (getClient calls notFound()).
  const [client, { businessName, generatedOn }] = await Promise.all([getClient(id), getReportHeader()]);
  const path = `/reports/client/${client.id}`;

  return (
    <ReportLayout
      title={`Statement for ${client.name}`}
      businessName={businessName}
      period={`${formatShortDate(range.from)} – ${formatShortDate(range.to)}`}
      generatedOn={generatedOn}
      csvHref={`${path}/export?${rangeQuery(range)}`}
      controls={<StatementRangeForm action={path} range={range} />}
    >
      <SectionBoundary skeleton={<StatementSkeleton />} errorMessage="Couldn't load this statement.">
        <StatementSections statementPromise={statementPromise} />
      </SectionBoundary>
    </ReportLayout>
  );
}
