import Link from "next/link";

type PageTabsProps<T extends string> = {
  /** Names the group for screen readers, e.g. "Settings sections". */
  label: string;
  tabs: readonly { id: T; label: string }[];
  current: T;
  /** The URL of a tab (usually `?tab=`), so each tab can be linked to. */
  hrefFor: (tab: T) => string;
};

/**
 * Page tabs as links, not a client tab widget: each tab is its own URL, loads
 * only its own data, survives a refresh, and the current one is
 * `aria-current`. Life vest and Settings use it. On a narrow phone the strip
 * scrolls sideways instead of squeezing the labels.
 */
export function PageTabs<T extends string>({ label, tabs, current, hrefFor }: PageTabsProps<T>) {
  return (
    <nav aria-label={label} data-tour="page-tabs" className="max-w-full overflow-x-auto self-start">
      <ul className="inline-flex gap-0.5 rounded-full sm:gap-1 bg-[var(--surface-inset)] p-1">
        {tabs.map((t) => {
          const active = t.id === current;
          return (
            <li key={t.id}>
              <Link
                href={hrefFor(t.id)}
                aria-current={active ? "page" : undefined}
                className={[
                  "flex min-h-11 items-center whitespace-nowrap rounded-full px-3 text-sm transition-colors sm:px-5",
                  "focus-visible:outline-2 focus-visible:outline-[var(--accent)]",
                  active
                    ? "bg-[var(--field-bg)] font-semibold text-[var(--text)] shadow-[var(--pill-shadow)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text)]",
                ].join(" ")}
              >
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
