import { SectionBoundary } from "@/global/components/section-boundary";
import { SkeletonLine, SkeletonPanel } from "@/global/components/skeleton";
import type { LifeVestView } from "../_server/queries";
import { PurchasesSection } from "./purchases-section";

/** The One-time tab: things bought once, paid in full or financed. */
export function PurchasesTab({ viewPromise }: { viewPromise: Promise<LifeVestView> }) {
  return (
    <div className="max-w-3xl">
      <SectionBoundary
        errorMessage="Couldn't load your purchases."
        skeleton={
          <SkeletonPanel title="One-time purchases" label="your purchases">
            {[0, 1, 2].map((i) => <SkeletonLine key={i} height="h-14" className="rounded-lg" />)}
          </SkeletonPanel>
        }
      >
        <PurchasesSection viewPromise={viewPromise} />
      </SectionBoundary>
    </div>
  );
}
