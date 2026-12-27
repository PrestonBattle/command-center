import { IconFileText } from "@tabler/icons-react";
import { ButtonLink } from "@/global/components/button-link";
import { PageHeader } from "@/global/components/layout";
import { PageTabs } from "@/global/components/page-tabs";
import { navIconFor } from "@/global/config/config";
import { CostsTab } from "./_components/costs-tab";
import { CoverageSection } from "./_components/coverage-section";
import { PurchasesTab } from "./_components/purchases-tab";
import { WhatIfTab } from "./_components/what-if-tab";
import { LIFE_VEST_TABS, lifeVestTabHref, toLifeVestTab } from "./_lib/tabs";
import { getLifeVestView } from "./_server/queries";

type Props = { searchParams: Promise<{ tab?: string }> };

/** The costs behind the floor, one-time purchases, and What if, with where you stand beside the tabs. */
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
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
        <div className="max-w-full xl:shrink-0">
          <PageTabs label="Life vest sections" tabs={LIFE_VEST_TABS} current={tab} hrefFor={lifeVestTabHref} />
        </div>
        <div className="min-w-0 flex-1">
          <CoverageSection viewPromise={viewPromise} />
        </div>
      </div>
      {tab === "costs" && <CostsTab viewPromise={viewPromise} />}
      {tab === "one-time" && <PurchasesTab viewPromise={viewPromise} />}
      {tab === "what-if" && <WhatIfTab viewPromise={viewPromise} />}
    </>
  );
}
