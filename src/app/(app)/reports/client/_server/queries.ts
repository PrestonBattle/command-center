import "server-only";

import { getCurrentOrg } from "@/global/data";
import { todayIso } from "@/global/lib/dates";
import { loadBusiness } from "../../../_lib/load-business";
import { buildStatement, type Statement } from "../_lib/statement";
import { parseStatementRange, type StatementRange } from "../_lib/statement-range";

/** The range from ?from=&to=, defaulting to this year so far in the org's timezone. */
export async function getStatementRange(from: string | undefined, to: string | undefined): Promise<StatementRange> {
  const org = await getCurrentOrg();
  return parseStatementRange(from, to, todayIso(org.timezone));
}

/**
 * One client's statement. The client is looked up in the org's own list, so
 * another org's id is simply not found (the page has already 404'd it).
 */
export async function getClientStatement(clientId: string, range: StatementRange): Promise<Statement> {
  const data = await loadBusiness();
  const client = data.clients.find((c) => c.id === clientId);
  if (!client) return { services: [], payments: [], paidCents: 0, outstanding: [], outstandingCents: 0 };
  return buildStatement({ client, services: data.services, payments: data.received, range, today: data.today });
}
