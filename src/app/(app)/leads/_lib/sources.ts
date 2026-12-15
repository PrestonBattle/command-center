import type { LeadRow, SourceRow } from "@/global/types/supabase/types";

/** A source as the lead form and cards need it. */
export type SourceOption = { id: string; name: string };

/** One row of "Where leads come from". */
export type SourceStat = { id: string; name: string; leads: number; won: number };

/**
 * Leads and wins per source, best first (most won, then most leads).
 * Won means the stage is Won or the lead became a client. Sources with no
 * leads yet are left out: the panel answers "what's working".
 */
export function sourceStats(
  leads: Pick<LeadRow, "source_id" | "stage" | "converted_client_id">[],
  sources: Pick<SourceRow, "id" | "name">[],
): SourceStat[] {
  const byId = new Map(sources.map((s) => [s.id, { id: s.id, name: s.name, leads: 0, won: 0 }]));
  for (const lead of leads) {
    const stat = lead.source_id ? byId.get(lead.source_id) : undefined;
    if (!stat) continue;
    stat.leads += 1;
    if (lead.stage === "won" || lead.converted_client_id) stat.won += 1;
  }
  return [...byId.values()]
    .filter((s) => s.leads > 0)
    .sort((a, b) => b.won - a.won || b.leads - a.leads || a.name.localeCompare(b.name));
}

/** An existing source with this name, ignoring case and spacing, so "Instagram" isn't added twice. */
export function findSourceByName(sources: SourceOption[], name: string): SourceOption | undefined {
  const wanted = name.trim().toLowerCase();
  return sources.find((s) => s.name.trim().toLowerCase() === wanted);
}
