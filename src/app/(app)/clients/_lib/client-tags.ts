import type { ClientTagRow, TagRow } from "@/global/types/supabase/types";

/** A tag as the screens show it. */
export type TagChip = { id: string; name: string };

/** Longest tag name; matches the schema's cap. */
export const MAX_TAG_LENGTH = 40;

/** Trims and collapses inner spaces, so "  big   spender " and "big spender" are one tag. */
export function normalizeTagName(name: string): string {
  return name.trim().replace(/\s+/g, " ");
}

/**
 * The saved tag with this name, ignoring case. Tag names are unique per org
 * in the database, so "VIP" and "vip" must resolve to the same tag rather
 * than fail on insert.
 */
export function findTagByName<T extends Pick<TagRow, "name">>(tags: T[], name: string): T | undefined {
  const wanted = normalizeTagName(name).toLowerCase();
  return tags.find((t) => t.name.toLowerCase() === wanted);
}

/** Each client's tags, sorted by name, from the org's tags and tag links. */
export function tagsByClient(links: Pick<ClientTagRow, "client_id" | "tag_id">[], tags: Pick<TagRow, "id" | "name">[]): Map<string, TagChip[]> {
  const byId = new Map(tags.map((t) => [t.id, t]));
  const out = new Map<string, TagChip[]>();
  for (const link of links) {
    const tag = byId.get(link.tag_id);
    if (!tag) continue;
    const list = out.get(link.client_id) ?? [];
    list.push({ id: tag.id, name: tag.name });
    out.set(link.client_id, list);
  }
  for (const list of out.values()) list.sort((a, b) => a.name.localeCompare(b.name));
  return out;
}

/** True when the client has the tag named in ?tag= (any case), or no tag filter is set. */
export function hasTag(tags: TagChip[], tagFilter: string): boolean {
  if (!tagFilter) return true;
  const wanted = tagFilter.toLowerCase();
  return tags.some((t) => t.name.toLowerCase() === wanted);
}
