import { SkeletonRegion, SkeletonRows } from "@/global/components/skeleton";

/** Shaped like the statement: three short tables. */
export function StatementSkeleton() {
  return (
    <SkeletonRegion label="the statement" className="flex flex-col gap-8">
      <SkeletonRows rows={2} />
      <SkeletonRows rows={4} />
      <SkeletonRows rows={2} />
    </SkeletonRegion>
  );
}
