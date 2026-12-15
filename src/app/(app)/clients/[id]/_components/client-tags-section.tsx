"use client";

import { use } from "react";
import type { ClientTagsView } from "../_server/queries";
import { AddTagForm } from "./add-tag-form";
import { TagChip } from "./tag-chip";

/** The client's tags and the add-a-tag field. A client section: it has live controls. */
export function ClientTagsSection({ clientId, tagsPromise }: { clientId: string; tagsPromise: Promise<ClientTagsView> }) {
  const { tags, suggestions } = use(tagsPromise);
  return (
    <section aria-labelledby="client-tags-heading" className="flex flex-wrap items-end gap-x-4 gap-y-2">
      <h2 id="client-tags-heading" className="sr-only">Tags</h2>
      {tags.length > 0 && (
        <ul aria-label="Tags" className="flex flex-wrap gap-2">
          {tags.map((t) => <TagChip key={t.id} clientId={clientId} tag={t} />)}
        </ul>
      )}
      <AddTagForm clientId={clientId} suggestions={suggestions} />
    </section>
  );
}
