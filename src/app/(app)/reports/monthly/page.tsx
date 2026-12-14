import { ReportLayout } from "@/global/components/report";
import { SectionBoundary } from "@/global/components/section-boundary";
import { formatMonth, monthParam } from "@/global/lib/dates";
import { MonthNav } from "../../money/_components/month-nav";
import { getMoneyMonth } from "../../money/_server/queries";
import { MonthlyReportSections } from "./_components/monthly-report-sections";
import { MonthlyReportSkeleton } from "./_components/monthly-report-skeleton";
import { getReportHeader } from "../_server/report-header";
import { getMonthlyReport } from "./_server/queries";

type Props = { searchParams: Promise<{ month?: string }> };

/** The monthly summary: the dashboard as a document, for any month. */
export default async function MonthlyReportPage({ searchParams }: Props) {
  // Both are free (the org is cached per request) and the header needs them.
  const month = await getMoneyMonth((await searchParams).month);
  const { businessName, generatedOn } = await getReportHeader();
  const viewPromise = getMonthlyReport(month);

  return (
    <ReportLayout
      title="Monthly summary"
      businessName={businessName}
      period={formatMonth(month.month)}
      generatedOn={generatedOn}
      csvHref={`/reports/monthly/export?month=${monthParam(month.month)}`}
      controls={<MonthNav month={month.month} isCurrent={month.isCurrent} basePath="/reports/monthly" />}
    >
      <SectionBoundary skeleton={<MonthlyReportSkeleton />} errorMessage="Couldn't load this month's report.">
        <MonthlyReportSections viewPromise={viewPromise} />
      </SectionBoundary>
    </ReportLayout>
  );
}
