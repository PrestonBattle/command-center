"use client";

import { ActionIcon } from "@mantine/core";
import { IconX } from "@tabler/icons-react";
import Link from "next/link";
import { useActionButton } from "@/global/hooks/use-action-button";
import type { TagChip as Tag } from "../../_lib/client-tags";
import { removeClientTag } from "../../tag-actions";

/** One tag on the client page: its name, a link to every client with it, and a remove button. */
export function TagChip({ clientId, tag }: { clientId: string; tag: Tag }) {
  const remove = useActionButton(removeClientTag);
  return (
    <li className="flex items-center gap-1 rounded-full border border-[var(--divider)] bg-[var(--field-bg)] py-0.5 pl-3 pr-0.5 text-sm">
      <Link href={`/clients?tag=${encodeURIComponent(tag.name)}`} className="font-medium hover:underline focus-visible:underline">
        {tag.name}
      </Link>
      <ActionIcon
        variant="subtle"
        color="ink"
        radius="xl"
        size={44}
        loading={remove.pending}
        aria-label={`Remove tag ${tag.name}`}
        onClick={() => remove.run({ clientId, tagId: tag.id })}
      >
        <IconX size={14} aria-hidden />
      </ActionIcon>
      {remove.error && <span role="alert" className="sr-only">{remove.error}</span>}
    </li>
  );
}
