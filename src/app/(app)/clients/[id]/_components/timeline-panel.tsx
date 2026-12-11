import { GlassPanel } from "@/global/components/glass/glass-panel";
import { formatShortDate } from "@/global/lib/dates";
import type { TimelineEvent } from "../_lib/timeline";
import { AddNoteForm } from "./add-note-form";

type Props = { clientId: string; events: TimelineEvent[] };

/** Everything that happened with this client, newest first, with a box to add a note. */
export function TimelinePanel({ clientId, events }: Props) {
  return (
    <GlassPanel title="Timeline" description="Payments, services, status changes and notes.">
      <AddNoteForm clientId={clientId} />
      <ol className="flex flex-col">
        {events.map((e) => (
          <li key={e.id} className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 border-t border-[var(--divider)] py-3 text-sm">
            <time dateTime={e.date} className="tabular-nums text-[var(--text-muted)]">{formatShortDate(e.date)}</time>
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="font-semibold">{e.title}</span>
              {e.detail && <span className="whitespace-pre-line break-words text-[var(--text-muted)]">{e.detail}</span>}
            </div>
          </li>
        ))}
      </ol>
    </GlassPanel>
  );
}
