import { PageHeader } from "@/global/components/layout";
import { navIconFor } from "@/global/config/config";
import { SectionBoundary } from "@/global/components/section-boundary";
import { SkeletonLine, SkeletonPanel } from "@/global/components/skeleton";
import { formatMonth } from "@/global/lib/dates";
import { MoneySection } from "./_components/money-section";
import { MoneySkeleton } from "./_components/money-skeleton";
import { MonthNav } from "./_components/month-nav";
import { RevenueHistorySection } from "./_components/revenue-history-section";
import { getMoneyMonth, getMoneyView, getRevenueHistory } from "./_server/queries";

type Props = { searchParams: Promise<{ month?: string; all?: string }> };

/** Money in for one month: what's expected, what's paid, what's late. ?month=YYYY-MM */
export default async function MoneyPage({ searchParams }: Props) {
  const { month: param, all } = await searchParams;
  // Which month (and so the title and month nav) is known at once; see
  // getMoneyMonth for why awaiting it here is free. The money streams in.
  const selected = await getMoneyMonth(param);
  const viewPromise = getMoneyView(selected);
  const historyPromise = getRevenueHistory();

  return (
    <>
      <PageHeader
        title="Money"
        icon={navIconFor("/money")}
        description={`Cash in, ${formatMonth(selected.month)}`}
        actions={<MonthNav month={selected.month} isCurrent={selected.isCurrent} />}
      />
      <SectionBoundary skeleton={<MoneySkeleton />} errorMessage="Couldn't load your payments.">
        <MoneySection viewPromise={viewPromise} month={selected.month} showAll={all === "1"} />
      </SectionBoundary>
      <SectionBoundary
        errorMessage="Couldn't load the last 12 months."
        skeleton={
          <SkeletonPanel title="Last 12 months" label="the last 12 months">
            <SkeletonLine width="w-2/3" />
            <SkeletonLine height="h-56" className="rounded-xl" />
          </SkeletonPanel>
        }
      >
        <RevenueHistorySection historyPromise={historyPromise} />
      </SectionBoundary>
    </>
  );
}
