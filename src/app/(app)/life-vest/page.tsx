import { PageHeader } from "@/global/components/layout";
import { CostsTab } from "./_components/costs-tab";
import { DashboardTab } from "./_components/dashboard-tab";
import { LifeVestTabs } from "./_components/life-vest-tabs";
import { toLifeVestTab } from "./_lib/tabs";
import { getLifeVestView } from "./_server/queries";

type Props = { searchParams: Promise<{ tab?: string }> };

/** The floor, in two tabs: the dashboard (coverage, What if) and the monthly costs behind it. */
export default async function LifeVestPage({ searchParams }: Props) {
  const tab = toLifeVestTab((await searchParams).tab);
  const viewPromise = getLifeVestView();

  return (
    <>
      <PageHeader title="Life vest" description="Your floor, and what would sink it." />
      <LifeVestTabs current={tab} />
      {tab === "costs" ? <CostsTab viewPromise={viewPromise} /> : <DashboardTab viewPromise={viewPromise} />}
    </>
  );
}
