import type { ReactNode } from "react";

type PageHeaderProps = {
  title: string;
  description?: ReactNode;
  /** Small icon beside the title; top-level pages pass their nav icon (`navIconFor`). */
  icon?: ReactNode;
  /** Right side: usually the page's main button. */
  actions?: ReactNode;
};

/**
 * The one `<h1>` on a page, an optional supporting line, and optional actions.
 * Deliberately quiet (a 24px title, a hairline under it) so it reads as part
 * of the page's chrome, like the sidebar, instead of a poster on the
 * background. The icon chip repeats the nav icon so the two feel related.
 */
export function PageHeader({ title, description, icon, actions }: PageHeaderProps) {
  return (
    <header data-tour="page-header" className="app-header flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-[var(--divider)] pb-5">
      <div className="flex min-w-0 items-center gap-3.5">
        {icon && (
          <span
            aria-hidden
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--divider)] bg-[var(--surface-inset)] text-[var(--accent)]"
          >
            {icon}
          </span>
        )}
        <div className="flex min-w-0 flex-col">
          <h1 className="font-display text-2xl font-semibold leading-tight">{title}</h1>
          {description && <p className="text-sm text-[var(--text-muted)]">{description}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </header>
  );
}
