import type { ReactNode } from "react";

/** One column: its header, and right alignment for numbers and money. */
export type ReportColumn = { label: string; align?: "left" | "right" };

type ReportTableProps = {
  /** Read by screen readers as the table's name. */
  caption: string;
  columns: ReportColumn[];
  rows: ReactNode[][];
  /** A totals row, one cell per column (use "" for blanks). */
  totals?: ReactNode[];
  /** Shown instead of an empty table. */
  emptyText?: string;
};

const ALIGN = { left: "text-left", right: "text-right tabular-nums" } as const;

/**
 * A plain report table: a real <table>, numbers right-aligned in tabular
 * figures so columns line up, an optional bold totals row. No row actions:
 * reports are read, printed and filed.
 */
export function ReportTable({ caption, columns, rows, totals, emptyText = "Nothing to show." }: ReportTableProps) {
  if (rows.length === 0) return <p className="text-sm text-[var(--text-muted)]">{emptyText}</p>;
  const align = (i: number) => ALIGN[columns[i]?.align ?? "left"];

  return (
    <table className="w-full border-collapse text-sm">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b border-[var(--divider)] text-[var(--text-muted)]">
          {columns.map((c, i) => (
            <th key={c.label} scope="col" className={`py-2 pr-3 font-semibold last:pr-0 ${align(i)}`}>
              {c.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, r) => (
          <tr key={r} className="border-b border-[var(--divider)]">
            {row.map((cell, i) => (
              <td key={i} className={`py-2 pr-3 last:pr-0 ${align(i)}`}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
      {totals && (
        <tfoot>
          <tr className="font-bold">
            {totals.map((cell, i) => (
              <td key={i} className={`pt-3 pr-3 last:pr-0 ${align(i)}`}>{cell}</td>
            ))}
          </tr>
        </tfoot>
      )}
    </table>
  );
}
