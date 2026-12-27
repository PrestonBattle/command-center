import { StatusBadge } from "@/global/components/layout";
import { formatShortDate } from "@/global/lib/dates";
import { formatCents } from "@/global/lib/money";
import type { PurchaseView } from "../_server/queries";
import { PurchaseMenu } from "./purchase-menu";

/** What the amount on the right means for each state. */
const AMOUNT_NOTE = { active: "this month", upcoming: "not started", past: "total" } as const;

/** Purchases as rows: what it is, how it counts, and what it adds this month. */
export function PurchaseList({ purchases }: { purchases: PurchaseView[] }) {
  return (
    <ul className="flex flex-col divide-y divide-[var(--divider)]">
      {purchases.map(({ row, state, thisMonthCents, summary }) => (
        <li key={row.id} className="flex items-center gap-3 py-3">
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-semibold">{row.label}</span>
              <StatusBadge tone="neutral">{row.scope === "personal" ? "Personal" : "Business"}</StatusBadge>
            </p>
            <p className="text-sm text-[var(--text-muted)]">{summary}</p>
            <p className="text-xs text-[var(--text-faint)]">
              {formatCents(row.amount_cents)} · {row.payment_frequency ? "first payment" : "bought"} {formatShortDate(row.starts_on)}
            </p>
          </div>
          <p className="shrink-0 text-right">
            <span className="block font-display text-lg font-bold tabular-nums">{formatCents(state === "active" ? thisMonthCents : row.amount_cents)}</span>
            <span className="text-xs text-[var(--text-muted)]">{AMOUNT_NOTE[state]}</span>
          </p>
          <PurchaseMenu purchase={row} ended={state === "past" && row.paid_off_on === null} />
        </li>
      ))}
    </ul>
  );
}
