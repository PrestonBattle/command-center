import { ReportLayout } from "@/global/components/report";
import { SectionBoundary } from "@/global/components/section-boundary";
import { MonthlyReportSkeleton } from "../monthly/_components/monthly-report-skeleton";
import { getReportHeader } from "../_server/report-header";
import { YearNav } from "./_components/year-nav";
import { YearReportSections } from "./_components/year-report-sections";
import { getReportYear, getYearReport } from "./_server/queries";

type Props = { searchParams: Promise<{ year?: string }> };

/** The year summary: revenue by month and by client, for taxes and the accountant. */
export default async function YearReportPage({ searchParams }: Props) {
  // Both are free (the org is cached per request) and the header needs them.
  const { year, currentYear } = await getReportYear((await searchParams).year);
  const { businessName, generatedOn } = await getReportHeader();
  const reportPromise = getYearReport(year);

  return (
    <ReportLayout
      title="Year summary"
      businessName={businessName}
      period={String(year)}
      generatedOn={generatedOn}
      csvHref={`/reports/year/export?year=${year}`}
      controls={<YearNav year={year} currentYear={currentYear} />}
    >
      {/* Same shape as the monthly report: figures, then tables. */}
      <SectionBoundary skeleton={<MonthlyReportSkeleton />} errorMessage="Couldn't load this year's report.">
        <YearReportSections reportPromise={reportPromise} />
      </SectionBoundary>
    </ReportLayout>
  );
}
