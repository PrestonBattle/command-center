import type { ActivityRow } from "@/global/types/supabase/types";
import { buildTimeline } from "../_lib/timeline";
import type { ClientDetails } from "../_server/queries";
import { TimelinePanel } from "./timeline-panel";

type Props = {
  clientId: string;
  signedOn: string;
  detailsPromise: Promise<ClientDetails>;
  activitiesPromise: Promise<ActivityRow[]>;
};

/** The client's timeline, once services, payments and notes have loaded. */
export async function TimelineSection({ clientId, signedOn, detailsPromise, activitiesPromise }: Props) {
  const [{ services, payments }, activities] = await Promise.all([detailsPromise, activitiesPromise]);
  return <TimelinePanel clientId={clientId} events={buildTimeline({ signedOn, services, payments, activities })} />;
}
