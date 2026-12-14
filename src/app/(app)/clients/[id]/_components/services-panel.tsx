import { GlassPanel } from "@/global/components/glass/glass-panel";
import { EmptyState } from "@/global/components/layout";
import { isServiceActive, monthlyCents } from "@/global/lib/billing";
import { formatShortDate } from "@/global/lib/dates";
import { intervalLabel } from "@/global/lib/intervals";
import { formatCents } from "@/global/lib/money";
import type { ClientServiceRow } from "@/global/types/supabase/types";
import { AddServiceForm } from "./add-service-form";
import { EditServiceButton } from "./edit-service-button";
import { ServiceState } from "./service-state";

type Props = { clientId: string; services: ClientServiceRow[]; today: string };

/** What the client pays for, with the monthly total and a way to add more. */
export function ServicesPanel({ clientId, services, today }: Props) {
  const active = services.filter((s) => isServiceActive(s, today));
  const total = active.reduce((t, s) => t + monthlyCents(s), 0);

  return (
    <GlassPanel title="Services" actions={<span className="font-display text-xl font-bold tabular-nums">{formatCents(total)}/mo</span>}>
      {services.length === 0 ? (
        <EmptyState title="No services yet" description="Add what they pay for and how often." />
      ) : (
        <ul className="flex flex-col">
          {services.map((s) => {
            const running = isServiceActive(s, today);
            return (
              <li key={s.id} className="flex flex-wrap items-center gap-3 border-t border-[var(--divider)] py-3 first:border-t-0">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{s.name}</p>
                  <p className="text-sm text-[var(--text-muted)]">
                    {formatCents(s.amount_cents)} · {intervalLabel(s.interval_months)} · since {formatShortDate(s.started_on)}
                  </p>
                </div>
                {/* Only a service with no end date can be edited: one already
                    ending (an earlier change starts next month) would be copied twice. */}
                {!s.ended_on && <EditServiceButton clientId={clientId} service={s} />}
                <ServiceState service={s} running={running} clientId={clientId} today={today} />
              </li>
            );
          })}
        </ul>
      )}
      <AddServiceForm clientId={clientId} today={today} />
    </GlassPanel>
  );
}
