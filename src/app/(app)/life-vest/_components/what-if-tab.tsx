import { SectionBoundary } from "@/global/components/section-boundary";
import { SkeletonPanel } from "@/global/components/skeleton";
import type { LifeVestView } from "../_server/queries";
import { WhatIfSection } from "./what-if-section";

/** The What if tab: try a change without saving it. */
export function WhatIfTab({ viewPromise }: { viewPromise: Promise<LifeVestView> }) {
  return (
    <div className="max-w-3xl">
      <SectionBoundary skeleton={<SkeletonPanel title="What if…" label="what if" lines={4} />} errorMessage="Couldn't load What if.">
        <WhatIfSection viewPromise={viewPromise} />
      </SectionBoundary>
    </div>
  );
}
