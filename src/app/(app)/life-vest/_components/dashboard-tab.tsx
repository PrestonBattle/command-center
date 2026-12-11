import { SectionBoundary } from "@/global/components/section-boundary";
import { SkeletonLine, SkeletonPanel } from "@/global/components/skeleton";
import type { LifeVestView } from "../_server/queries";
import { CoverageSection } from "./coverage-section";
import { WhatIfSection } from "./what-if-section";

/** The Dashboard tab: coverage against the floor, and What if. */
export function DashboardTab({ viewPromise }: { viewPromise: Promise<LifeVestView> }) {
  return (
    <div className="grid items-start gap-6 xl:grid-cols-2">
      <SectionBoundary
        errorMessage="Couldn't load your coverage."
        skeleton={
          <SkeletonPanel title="If nothing changes" label="your coverage">
            <SkeletonLine width="w-40" height="h-14" />
            <SkeletonLine height="h-3" className="rounded-full" />
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((i) => <SkeletonLine key={i} height="h-20" className="rounded-xl" />)}
            </div>
          </SkeletonPanel>
        }
      >
        <CoverageSection viewPromise={viewPromise} />
      </SectionBoundary>
      <SectionBoundary skeleton={<SkeletonPanel title="What if…" label="what if" lines={4} />} errorMessage="Couldn't load What if.">
        <WhatIfSection viewPromise={viewPromise} />
      </SectionBoundary>
    </div>
  );
}
