import Link from "next/link";
import type { TagChip } from "../_lib/client-tags";

/**
 * A client card's tags. Each is a link that filters the list to that tag;
 * z-10 lifts them above the card's stretched name link.
 */
export function ClientTagLinks({ tags }: { tags: TagChip[] }) {
  if (tags.length === 0) return null;
  return (
    <ul aria-label="Tags" className="relative z-10 flex flex-wrap gap-1.5">
      {tags.map((t) => (
        <li key={t.id}>
          <Link
            href={`/clients?tag=${encodeURIComponent(t.name)}`}
            aria-label={`Show clients tagged ${t.name}`}
            className="group inline-flex min-h-11 items-center rounded-full focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          >
            {/* The pill looks small; the link around it is a 44px tap target. */}
            <span className="rounded-full bg-[var(--surface-inset)] px-2.5 py-1 text-xs font-semibold text-[var(--text-muted)] group-hover:text-[var(--text)]">
              {t.name}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
