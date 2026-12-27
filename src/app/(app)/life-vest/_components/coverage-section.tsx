import { SectionBoundary } from "@/global/components/section-boundary";
import { SkeletonLine, SkeletonRegion } from "@/global/components/skeleton";
import type { LifeVestView } from "../_server/queries";
import { CoverageBar } from "./coverage-bar";

type Props = { viewPromise: Promise<LifeVestView> };

async function LoadedCoverage({ viewPromise }: Props) {
  return <CoverageBar {...(await viewPromise).coverage} />;
}

/** The coverage bar, with its own loading and error state so the tabs never wait for it. */
export function CoverageSection({ viewPromise }: Props) {
  return (
    <SectionBoundary
      errorMessage="Couldn't load your coverage."
      skeleton={<SkeletonRegion label="your coverage"><SkeletonLine height="h-[70px]" className="rounded-3xl" /></SkeletonRegion>}
    >
      <LoadedCoverage viewPromise={viewPromise} />
    </SectionBoundary>
  );
}
