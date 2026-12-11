import { csvResponse } from "@/global/lib/csv-response";
import { monthParam } from "@/global/lib/dates";
import { toCsv } from "@/global/lib/to-csv";
import { getMoneyMonth } from "../../../money/_server/queries";
import { monthlyCsvRows } from "../_lib/monthly-csv";
import { getMonthlyReport } from "../_server/queries";

/*
 * A read-only download, like Settings' data export: a route handler rather
 * than a server action, reading through the data layer (signed-out callers
 * are sent to log in like any page).
 */

/** GET /reports/monthly/export?month=YYYY-MM → the month's client table as CSV. */
export async function GET(request: Request) {
  const month = await getMoneyMonth(new URL(request.url).searchParams.get("month") ?? undefined);
  const { report } = await getMonthlyReport(month);
  const { headers, rows } = monthlyCsvRows(report);
  return csvResponse(`command-center-monthly-${monthParam(month.month)}.csv`, toCsv(headers, rows));
}
