import { StatusBadge } from "@/global/components/layout";
import { formatShortDate } from "@/global/lib/dates";
import type { ClientServiceRow } from "@/global/types/supabase/types";
import { EndServiceButton } from "./end-service-button";

type Props = {
  service: Pick<ClientServiceRow, "id" | "name" | "started_on" | "ended_on">;
  running: boolean;
  clientId: string;
  today: string;
};

/**
 * The right side of a service row: End for a running service, or where it
 * stands (starts, ends, ended) as a badge.
 */
export function ServiceState({ service, running, clientId, today }: Props) {
  if (running && !service.ended_on) {
    return <EndServiceButton serviceId={service.id} clientId={clientId} serviceName={service.name} />;
  }
  const label =
    service.ended_on && service.ended_on < today
      ? `Ended ${formatShortDate(service.ended_on)}`
      : running && service.ended_on
        ? `Ends ${formatShortDate(service.ended_on)}`
        : `Starts ${formatShortDate(service.started_on)}`;
  return <StatusBadge tone="neutral">{label}</StatusBadge>;
}
