import { Suspense } from "react";
import { PageHeader } from "@/global/components/layout";
import { navIconFor } from "@/global/config/config";
import { SectionBoundary } from "@/global/components/section-boundary";
import { Button } from "@mantine/core";
import { SkeletonLine, SkeletonPanel } from "@/global/components/skeleton";
import { AddLeadButton } from "./_components/add-lead-button";
import { CloseStatsSection } from "./_components/close-stats-section";
import { CloseStatsSkeleton } from "./_components/close-stats-skeleton";
import { LeadsMatchCount } from "./_components/leads-match-count";
import { LeadsSection } from "./_components/leads-section";
import { LeadsSkeleton } from "./_components/leads-skeleton";
import { LeadsSummary } from "./_components/leads-summary";
import { LeadsToolbar } from "./_components/leads-toolbar";
import { SourcesSection } from "./_components/sources-section";
import { getLeadsView } from "./_server/queries";

type Props = { searchParams: Promise<{ q?: string }> };

/** The pipeline: one column per stage, filtered by ?q= when searching. */
export default async function LeadsPage({ searchParams }: Props) {
  // The URL is read up front (the search box needs it now); the query
  // starts here and streams into the header numbers and the board.
  const { q = "" } = await searchParams;
  const viewPromise = getLeadsView({ q });
  const numbersPromise = viewPromise.catch(() => null);
  // A failed load shows on the board; Add lead still works, with no sources.
  const sourcesPromise = viewPromise.then((v) => v.sources).catch(() => []);

  return (
    <>
      <PageHeader
        title="Leads"
        icon={navIconFor("/leads")}
        description={
          <Suspense fallback={<SkeletonLine width="w-64" height="h-4" className="my-1" />}>
            <LeadsSummary viewPromise={numbersPromise} />
          </Suspense>
        }
        actions={
          <Suspense fallback={<Button disabled>Add lead</Button>}>
            <AddLeadButton sourcesPromise={sourcesPromise} />
          </Suspense>
        }
      />
      <SectionBoundary skeleton={<CloseStatsSkeleton />} errorMessage="Couldn't load your win rate.">
        <CloseStatsSection viewPromise={viewPromise} />
      </SectionBoundary>
      <LeadsToolbar
        query={q}
        matches={
          <Suspense fallback={null}>
            <LeadsMatchCount viewPromise={numbersPromise} query={q} />
          </Suspense>
        }
      />
      <SectionBoundary skeleton={<LeadsSkeleton />} errorMessage="Couldn't load your leads.">
        <LeadsSection viewPromise={viewPromise} query={q} />
      </SectionBoundary>
      <SectionBoundary
        skeleton={<SkeletonPanel title="Where leads come from" label="where leads come from" lines={3} />}
        errorMessage="Couldn't load where your leads come from."
      >
        <SourcesSection viewPromise={viewPromise} />
      </SectionBoundary>
    </>
  );
}
