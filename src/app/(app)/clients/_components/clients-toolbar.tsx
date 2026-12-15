"use client";

import { Button, SegmentedControl } from "@mantine/core";
import { IconX } from "@tabler/icons-react";
import Glass from "@/global/components/glass/glass";
import { SearchInput } from "@/global/components/inputs";
import { useSetSearchParam } from "@/global/hooks/use-set-search-param";
import { CLIENT_STATUSES } from "@/global/lib/client-status";

const FILTERS = [{ value: "all", label: "All" }, ...CLIENT_STATUSES.map(({ value, label }) => ({ value, label }))];

/**
 * Search, status filter and the active tag filter. All live in the URL
 * (?q=&status=&tag=), so a filtered view can be bookmarked and the server
 * does the filtering. A tag filter is set by clicking a tag on a card.
 */
export function ClientsToolbar({ query, status, tag }: { query: string; status: string; tag: string }) {
  const setParam = useSetSearchParam();

  return (
    <Glass className="flex flex-col gap-3 rounded-2xl p-3 md:flex-row md:items-center">
      <SearchInput className="flex-1" label="Search clients" placeholder="Search by name or email" value={query} />
      {/* Five statuses don't fit a phone's width; the row scrolls sideways
          instead of squashing the words, and the cut-off edge shows there's more. */}
      <div className="-mx-1 max-w-full overflow-x-auto px-1">
        <SegmentedControl aria-label="Filter by status" data={FILTERS} value={status} onChange={(v) => setParam("status", v)} />
      </div>
      {tag && (
        <Button
          variant="light"
          color="ink"
          rightSection={<IconX size={14} aria-hidden />}
          onClick={() => setParam("tag", "")}
          aria-label={`Tagged ${tag}. Clear tag filter`}
        >
          Tagged: {tag}
        </Button>
      )}
    </Glass>
  );
}
