import { GlassPanel } from "@/global/components/glass/glass-panel";
import type { BusinessView } from "../_server/queries";
import { PaymentCheckRow } from "./payment-check-row";

/**
 * "Did these come in?": payments counted as paid that are a few days old.
 * Nothing to do means nothing shown. Ignoring them is fine: after two weeks
 * they stay counted as received.
 */
export async function PaymentChecksSection({ businessPromise }: { businessPromise: Promise<BusinessView> }) {
  const { toCheck } = await businessPromise;
  if (toCheck.length === 0) return null;
  return (
    <GlassPanel title="Did these come in?" description="We counted these as paid. Say No for any that didn't arrive.">
      <ul className="flex flex-col">
        {toCheck.map((r) => <PaymentCheckRow key={r.key} row={r} />)}
      </ul>
    </GlassPanel>
  );
}
