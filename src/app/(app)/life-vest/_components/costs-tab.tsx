import { SectionBoundary } from "@/global/components/section-boundary";
import { SkeletonLine, SkeletonPanel } from "@/global/components/skeleton";
import type { LifeVestView } from "../_server/queries";
import { FloorSection } from "./floor-section";

/** The Monthly costs tab: personal or business costs, custom ones included, with the floor beside them. */
export function CostsTab({ viewPromise }: { viewPromise: Promise<LifeVestView> }) {
  return (
    <SectionBoundary
      errorMessage="Couldn't load your costs."
      skeleton={
        <SkeletonPanel label="your costs">
          <SkeletonLine width="w-52" height="h-11" className="rounded-full" />
          {Array.from({ length: 6 }, (_, i) => <SkeletonLine key={i} height="h-12" className="rounded-lg" />)}
        </SkeletonPanel>
      }
    >
      <FloorSection viewPromise={viewPromise} />
    </SectionBoundary>
  );
}
