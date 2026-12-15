import { centsToDollars } from "@/global/lib/money";
import type { CsvCell } from "@/global/lib/to-csv";
import type { LifeVestReport } from "./life-vest-report";

/** Every cost (scope, item, monthly dollars), then the floor and coverage as summary rows. */
export function lifeVestCsvRows(report: LifeVestReport): { headers: string[]; rows: CsvCell[][] } {
  const cost = (scope: string) => (c: { label: string; monthlyCents: number }): CsvCell[] => [scope, c.label, centsToDollars(c.monthlyCents)];
  const rows: CsvCell[][] = [
    ...report.personal.map(cost("Personal")),
    ...report.business.map(cost("Business")),
    ["Summary", "Personal total", centsToDollars(report.floor.personalCents)],
    ["Summary", `Taxes on personal (${report.taxPercent}%)`, centsToDollars(report.floor.taxCents)],
    ["Summary", "Business total", centsToDollars(report.floor.businessCents)],
    ["Summary", "Floor", centsToDollars(report.floor.floorCents)],
    ["Summary", report.coverage.isEstimate ? "Revenue (estimate)" : "Recurring revenue", centsToDollars(report.coverage.revenueCents)],
    ["Summary", "Coverage (%)", report.coverage.percent],
  ];
  return { headers: ["Section", "Item", "Monthly amount ($)"], rows };
}
