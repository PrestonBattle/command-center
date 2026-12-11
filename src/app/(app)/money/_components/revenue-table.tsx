import { formatCents } from "@/global/lib/money";
import type { RevenueHistoryView } from "../_server/queries";

/** The chart's numbers as a table, behind "Show as table": exact figures, and the chart for screen readers. */
export function RevenueTable({ view }: { view: RevenueHistoryView }) {
  return (
    <details className="text-sm">
      <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold focus-visible:outline-2 focus-visible:outline-[var(--accent)]">
        Show as table
      </summary>
      <table className="mt-2 w-full text-left tabular-nums">
        <thead className="text-[var(--text-muted)]">
          <tr>
            <th scope="col" className="py-2 font-semibold">Month</th>
            <th scope="col" className="py-2 text-right font-semibold">Collected</th>
          </tr>
        </thead>
        <tbody>
          {view.months.map((m) => (
            <tr key={m.label} className="border-t border-[var(--divider)]">
              <th scope="row" className="py-2 font-normal">{m.label}</th>
              <td className="py-2 text-right">{formatCents(m.cents)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
