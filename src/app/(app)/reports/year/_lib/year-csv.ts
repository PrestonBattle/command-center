import { formatMonth } from "@/global/lib/dates";
import { centsToDollars } from "@/global/lib/money";
import type { CsvCell } from "@/global/lib/to-csv";
import type { YearReport } from "./year-report";

/**
 * The year as ONE CSV with a "Section" column (Month, Client, One-off), so an
 * accountant gets everything in a single file and can filter by section in
 * any spreadsheet. Dollars as plain numbers; blank where a column doesn't
 * apply to that section.
 */
export function yearCsvRows(report: YearReport): { headers: string[]; rows: CsvCell[][] } {
  const rows: CsvCell[][] = [];
  for (const m of report.months) {
    rows.push([
      "Month",
      formatMonth({ year: report.year, month: m.month }),
      centsToDollars(m.receivedCents),
      centsToDollars(m.recurringCents),
      centsToDollars(m.oneOffCents),
      m.vsFloorCents === null ? "" : centsToDollars(m.vsFloorCents),
    ]);
  }
  rows.push(["Month", "Total", centsToDollars(report.totalCents), centsToDollars(report.recurringCents), centsToDollars(report.oneOffCents), ""]);
  for (const c of report.clients) rows.push(["Client", c.clientName, centsToDollars(c.receivedCents), "", "", ""]);
  for (const o of report.oneOffs) rows.push(["One-off", `${o.paidOn} ${o.clientName}`, centsToDollars(o.amountCents), "", centsToDollars(o.amountCents), ""]);
  return {
    headers: ["Section", "Item", "Received ($)", "Recurring ($)", "One-off ($)", "Vs today's floor ($)"],
    rows,
  };
}
