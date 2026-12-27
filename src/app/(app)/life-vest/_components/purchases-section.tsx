import { GlassPanel } from "@/global/components/glass/glass-panel";
import { EmptyState } from "@/global/components/layout";
import { formatCents } from "@/global/lib/money";
import type { LifeVestView } from "../_server/queries";
import { AddPurchaseButton } from "./add-purchase-button";
import { PurchaseList } from "./purchase-list";

/** Purchases that count now or soon, then the ones that are done. */
export async function PurchasesSection({ viewPromise }: { viewPromise: Promise<LifeVestView> }) {
  const { purchases, today } = await viewPromise;
  const current = purchases.filter((p) => p.state !== "past");
  const past = purchases.filter((p) => p.state === "past");
  const monthCents = current.reduce((t, p) => t + p.thisMonthCents, 0);

  if (purchases.length === 0) {
    return (
      <GlassPanel>
        <EmptyState
          title="No one-time purchases yet"
          description="A laptop, a repair, a course. Add it here and it counts toward your floor only for the months it should."
          action={<AddPurchaseButton today={today} />}
        />
      </GlassPanel>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <GlassPanel title="One-time purchases" description={`${formatCents(monthCents)} of this month's costs`} actions={<AddPurchaseButton today={today} />}>
        {current.length > 0 ? <PurchaseList purchases={current} /> : <p className="text-[var(--text-muted)]">Nothing counts this month.</p>}
      </GlassPanel>
      {past.length > 0 && (
        <GlassPanel title="Done" description="These no longer count toward your floor.">
          <PurchaseList purchases={past} />
        </GlassPanel>
      )}
    </div>
  );
}
