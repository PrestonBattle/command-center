import { SkeletonCard, SkeletonRegion } from "@/global/components/skeleton";

/** Two compact stat tiles, shaped like CloseStatsSection. */
export function CloseStatsSkeleton() {
  return (
    <SkeletonRegion label="win rate and time to close" className="grid gap-4 sm:grid-cols-2">
      <SkeletonCard figure />
      <SkeletonCard figure />
    </SkeletonRegion>
  );
}
