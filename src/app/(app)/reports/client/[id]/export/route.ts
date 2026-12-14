import { csvResponse } from "@/global/lib/csv-response";
import { toCsv } from "@/global/lib/to-csv";
import { getClient } from "../../../../clients/[id]/_server/queries";
import { statementCsvRows } from "../../_lib/statement-csv";
import { getClientStatement, getStatementRange } from "../../_server/queries";

/*
 * A read-only download, like the monthly report's: a GET route through the
 * data layer. getClient 404s an id outside the org.
 */

/** GET /reports/client/{id}/export?from=&to= → the statement as CSV. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const search = new URL(request.url).searchParams;
  const range = await getStatementRange(search.get("from") ?? undefined, search.get("to") ?? undefined);
  const client = await getClient(id);
  const { headers, rows } = statementCsvRows(await getClientStatement(client.id, range));
  return csvResponse(`statement-${range.from}-to-${range.to}.csv`, toCsv(headers, rows));
}
