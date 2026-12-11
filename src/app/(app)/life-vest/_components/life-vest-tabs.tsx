import Link from "next/link";
import { LIFE_VEST_TABS, lifeVestTabHref, type LifeVestTab } from "../_lib/tabs";

/**
 * Dashboard / Monthly costs. Links, not a client tab widget: each tab is its
 * own URL and loads only its own data, and the current one is aria-current.
 */
export function LifeVestTabs({ current }: { current: LifeVestTab }) {
  return (
    <nav aria-label="Life vest sections">
      <ul className="inline-flex gap-1 rounded-full bg-[var(--surface-inset)] p-1">
        {LIFE_VEST_TABS.map((t) => {
          const active = t.id === current;
          return (
            <li key={t.id}>
              <Link
                href={lifeVestTabHref(t.id)}
                aria-current={active ? "page" : undefined}
                className={[
                  "flex min-h-11 items-center rounded-full px-5 text-sm transition-colors",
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
