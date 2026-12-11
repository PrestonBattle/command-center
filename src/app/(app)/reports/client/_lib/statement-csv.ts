import { centsToDollars } from "@/global/lib/money";
import type { CsvCell } from "@/global/lib/to-csv";
import type { Statement } from "./statement";

/** The statement's payments and outstanding lines as one CSV, each row labelled. Dollars as plain numbers. */
export function statementCsvRows(s: Statement): { headers: string[]; rows: CsvCell[][] } {
  const rows: CsvCell[][] = [
    ...s.payments.map((p) => ["Paid", p.paidOn, p.description, centsToDollars(p.amountCents)]),
    ["Total paid", "", "", centsToDollars(s.paidCents)],
    ...s.outstanding.map((o) => ["Outstanding", o.dueOn, o.description, centsToDollars(o.amountCents)]),
    ["Total outstanding", "", "", centsToDollars(s.outstandingCents)],
  ];
  return { headers: ["Type", "Date", "Description", "Amount ($)"], rows };
}
