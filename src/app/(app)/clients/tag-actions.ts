"use server";

import { getDataLayer } from "@/global/data";
import { invalid, type ActionResult } from "@/global/lib/action-result";
import { attempt } from "@/global/lib/attempt";
import { findTagByName, normalizeTagName } from "./_lib/client-tags";
import { refreshClient } from "./_lib/refresh";
import { addTagSchema, removeTagSchema } from "./_lib/schemas";

/*
 * Tag actions live beside actions.ts (like contact-actions.ts) so neither
 * file passes ~150 lines.
 */

/** Tags a client, reusing a tag with the same name (any case) or creating it. */
export async function addClientTag(input: unknown): Promise<ActionResult> {
  const parsed = addTagSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { clientId } = parsed.data;
  const name = normalizeTagName(parsed.data.name);
  const failed = await attempt("clients:add-tag", async () => {
    const dl = await getDataLayer();
    const existing = findTagByName(await dl.tags.list(), name);
    const tag = existing ?? (await dl.tags.insert({ name, color: null }));
    await dl.clientTags.add(clientId, tag.id);
  });
  if (failed) return failed;
  refreshClient(clientId);
  return { ok: true };
}

/** Takes one tag off a client. The tag itself stays for other clients. */
export async function removeClientTag(input: unknown): Promise<ActionResult> {
  const parsed = removeTagSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const failed = await attempt("clients:remove-tag", async () => {
    await (await getDataLayer()).clientTags.remove(parsed.data.clientId, parsed.data.tagId);
  });
  if (failed) return failed;
  refreshClient(parsed.data.clientId);
  return { ok: true };
}
