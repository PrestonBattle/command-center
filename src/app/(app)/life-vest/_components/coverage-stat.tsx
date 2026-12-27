type CoverageStatProps = {
  label: string;
  value: string;
  /** Small text after the value, e.g. the client's name. Cut short if it doesn't fit. */
  hint?: string;
};

/** One small figure in the coverage bar: label on top, value under it. */
export function CoverageStat({ label, value, hint }: CoverageStatProps) {
  return (
    <div className="min-w-0 lg:border-l lg:border-[var(--divider)] lg:pl-5">
      <dt className="truncate text-xs text-[var(--text-muted)]">{label}</dt>
      <dd className="flex items-baseline gap-1.5">
        <span className="font-display font-bold tabular-nums">{value}</span>
        {hint && <span title={hint} className="truncate text-xs text-[var(--text-muted)]">{hint}</span>}
      </dd>
    </div>
  );
}
