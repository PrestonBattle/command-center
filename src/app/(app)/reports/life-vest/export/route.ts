import { csvResponse } from "@/global/lib/csv-response";
import { toCsv } from "@/global/lib/to-csv";
import { lifeVestCsvRows } from "../_lib/life-vest-csv";
import { getLifeVestReport } from "../_server/queries";

/*
 * A read-only download through the data layer, like the monthly report's
 * export: a route handler rather than a server action.
 */

/** GET /reports/life-vest/export → every cost plus the floor summary, as CSV. */
export async function GET() {
  const { headers, rows } = lifeVestCsvRows(await getLifeVestReport());
  return csvResponse("command-center-life-vest.csv", toCsv(headers, rows));
}
