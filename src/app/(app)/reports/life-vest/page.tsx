import { ReportLayout } from "@/global/components/report";
import { SectionBoundary } from "@/global/components/section-boundary";
import { getReportHeader } from "@/app/(app)/reports/_server/report-header";
import { LifeVestReportSections } from "./_components/life-vest-report-sections";
import { LifeVestReportSkeleton } from "./_components/life-vest-report-skeleton";
import { getLifeVestReport } from "./_server/queries";

/** The Life vest on paper: the floor, its parts, coverage, client risk and every cost. */
export default async function LifeVestReportPage() {
  const { businessName, generatedOn } = await getReportHeader();
  const reportPromise = getLifeVestReport();

  return (
    <ReportLayout
      title="Life vest"
      businessName={businessName}
      period={`As of ${generatedOn}`}
      generatedOn={generatedOn}
      csvHref="/reports/life-vest/export"
    >
      <SectionBoundary skeleton={<LifeVestReportSkeleton />} errorMessage="Couldn't load the Life vest report.">
        <LifeVestReportSections reportPromise={reportPromise} />
      </SectionBoundary>
    </ReportLayout>
  );
}
