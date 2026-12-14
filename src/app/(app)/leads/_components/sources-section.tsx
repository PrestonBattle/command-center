import { GlassPanel } from "@/global/components/glass/glass-panel";
import type { LeadsView } from "../_server/queries";

/**
 * "Where leads come from": leads and wins per source. A server section: it
 * only reads. Shows how to start when no lead has a source yet.
 */
export async function SourcesSection({ viewPromise }: { viewPromise: Promise<LeadsView> }) {
  const { sourceStats } = await viewPromise;

  return (
    <GlassPanel title="Where leads come from" description="Leads and wins per source, across the whole pipeline.">
      {sourceStats.length === 0 ? (
        <p className="text-sm text-[var(--text-muted)]">
          No sources yet. Edit a lead and pick &ldquo;Where they came from&rdquo; to start seeing what works.
        </p>
      ) : (
        <table className="w-full text-left text-sm">
          <thead className="text-[var(--text-muted)]">
            <tr>
              <th scope="col" className="py-2 font-semibold">Source</th>
              <th scope="col" className="py-2 text-right font-semibold">Leads</th>
              <th scope="col" className="py-2 text-right font-semibold">Won</th>
            </tr>
          </thead>
          <tbody>
            {sourceStats.map((s) => (
              <tr key={s.id} className="border-t border-[var(--divider)]">
                <th scope="row" className="py-2.5 font-semibold">{s.name}</th>
                <td className="py-2.5 text-right tabular-nums">{s.leads}</td>
                <td className="py-2.5 text-right tabular-nums">{s.won}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </GlassPanel>
  );
}
