import { centsToDollars } from "@/global/lib/money";
import type { CsvCell } from "@/global/lib/to-csv";
import type { MonthlyReport } from "./monthly-report";

/** The monthly report's "by client" table as CSV rows, with a total row. Dollars as plain numbers. */
export function monthlyCsvRows(report: MonthlyReport): { headers: string[]; rows: CsvCell[][] } {
  const rows: CsvCell[][] = report.clients.map((c) => [
    c.clientName,
    centsToDollars(c.expectedCents),
    centsToDollars(c.receivedCents),
    c.status,
  ]);
  rows.push(["Total", centsToDollars(report.expectedCents), centsToDollars(report.receivedCents), ""]);
  return { headers: ["Client", "Expected ($)", "Received ($)", "Status"], rows };
}
