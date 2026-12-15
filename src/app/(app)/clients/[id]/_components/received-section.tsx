import type { ClientDetails } from "../_server/queries";
import { PaymentsPanel } from "./payments-panel";

type Props = { clientId: string; detailsPromise: Promise<ClientDetails> };

/** Payments received from this client, once loaded. */
export async function ReceivedSection({ clientId, detailsPromise }: Props) {
  const { payments, today } = await detailsPromise;
  return <PaymentsPanel clientId={clientId} payments={payments} today={today} />;
}
