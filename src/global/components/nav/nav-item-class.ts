/**
 * The look of a quiet action at the bottom of the sidebar (Help, Sign out),
 * shared so the two can't drift apart.
 */
export const NAV_ACTION_CLASS = [
  "group flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-sm",
  "text-[var(--text-muted)] transition-colors hover:bg-[var(--accent)]/8",
  "focus-visible:outline-2 focus-visible:outline-[var(--accent)]",
].join(" ");
