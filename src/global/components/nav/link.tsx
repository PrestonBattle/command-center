import Link from "next/link";

type NavbarLinkProps = {
  label: string;
  href: string;
  active?: boolean;
  leftSection?: React.ReactNode;
  /** Right-aligned count, like Drafts 10. Hidden when 0 or undefined. */
  count?: number;
  /** Indented, no icon — for sub-items under a section header. */
  nested?: boolean;
};

/**
 * No "use client" — this is a Link with no hooks or handlers, so it can
 * render on the server. Only the parent Navbar needs usePathname.
 *
 * The hover icon/label swap is gone: labels are always visible in this
 * layout, so there's nothing to reveal.
 */
export function NavbarLink({
  label,
  href,
  active,
  leftSection,
  count,
  nested = false,
}: NavbarLinkProps) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      data-active={active || undefined}
      className={[
        "group flex min-h-11 items-center gap-3 rounded-lg px-3 py-2",
        "focus-visible:outline-2 focus-visible:outline-[var(--accent)]",
        "text-sm transition-colors",
        nested ? "pl-11" : "",
        active
          ? "bg-[var(--accent)]/12 font-medium text-[var(--text)]"
          : "text-[var(--text-muted)] hover:bg-[var(--accent)]/8 hover:text-[var(--text)]",
      ].join(" ")}
    >
      {leftSection && (
        <span
          aria-hidden
          className={[
            "shrink-0 transition-colors",
            // nav-bubble: the Prairie themes draw a glass bubble here.
            active ? "nav-bubble text-[var(--accent)]" : "text-[var(--text-faint)] group-hover:text-[var(--text)]",
          ].join(" ")}
        >
          {leftSection}
        </span>
      )}

      <span className="flex-1 truncate">{label}</span>

      {/* Falsy check, not != undefined — a count of 0 is noise, not news. */}
      {count ? (
        <span
          className={[
            "shrink-0 rounded-md px-1.5 py-0.5 text-xs tabular-nums",
            active
              ? "bg-[var(--accent)]/20 text-[var(--text)]"
              : "bg-[var(--accent)]/8 text-[var(--text-faint)]",
          ].join(" ")}
        >
          {count}
        </span>
      ) : null}
    </Link>
  );
}