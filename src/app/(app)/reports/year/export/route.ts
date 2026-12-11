import { csvResponse } from "@/global/lib/csv-response";
import { toCsv } from "@/global/lib/to-csv";
import { yearCsvRows } from "../_lib/year-csv";
import { getReportYear, getYearReport } from "../_server/queries";

/*
 * A read-only download, like the monthly report's: a route handler reading
 * through the data layer (signed-out callers are sent to log in).
 */

/** GET /reports/year/export?year=YYYY → the year as one CSV (months, clients, one-offs). */
export async function GET(request: Request) {
  const { year } = await getReportYear(new URL(request.url).searchParams.get("year") ?? undefined);
  const { headers, rows } = yearCsvRows(await getYearReport(year));
  return csvResponse(`command-center-year-${year}.csv`, toCsv(headers, rows));
}
