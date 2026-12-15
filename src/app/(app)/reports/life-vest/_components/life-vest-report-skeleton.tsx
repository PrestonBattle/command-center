import { SkeletonLine, SkeletonRegion, SkeletonRows } from "@/global/components/skeleton";

/** Shaped like the report: a row of figures, then tables. */
export function LifeVestReportSkeleton() {
  return (
    <SkeletonRegion label="the report" className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => <SkeletonLine key={i} height="h-12" />)}
      </div>
      <SkeletonRows rows={4} />
      <SkeletonRows rows={6} />
    </SkeletonRegion>
  );
}
