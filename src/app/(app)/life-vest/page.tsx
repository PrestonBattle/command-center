import { IconFileText } from "@tabler/icons-react";
import { ButtonLink } from "@/global/components/button-link";
import { PageHeader } from "@/global/components/layout";
import { navIconFor } from "@/global/config/config";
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
      <PageHeader
        title="Life vest"
        icon={navIconFor("/life-vest")}
        description="Your floor, and what would sink it."
        actions={
          <ButtonLink href="/reports/life-vest" leftSection={<IconFileText size={16} aria-hidden />}>
            Download report
          </ButtonLink>
        }
      />
      <LifeVestTabs current={tab} />
      {tab === "costs" ? <CostsTab viewPromise={viewPromise} /> : <DashboardTab viewPromise={viewPromise} />}
    </>
  );
}
