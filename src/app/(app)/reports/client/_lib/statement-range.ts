/** The dates a statement covers, as "YYYY-MM-DD", inclusive. */
export type StatementRange = { from: string; to: string };

const ISO = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value: string | undefined): value is string {
  if (!value || !ISO.test(value)) return false;
  const d = new Date(`${value}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/**
 * Reads ?from= and ?to= into a range. Anything missing or malformed falls
 * back to the start of this year → today; a backwards range is swapped
 * rather than rejected, since the intent is obvious.
 */
export function parseStatementRange(from: string | undefined, to: string | undefined, today: string): StatementRange {
  const start = isRealDate(from) ? from : `${today.slice(0, 4)}-01-01`;
  const end = isRealDate(to) ? to : today;
  return start <= end ? { from: start, to: end } : { from: end, to: start };
}

/** Query string for a range, for links and the CSV route. */
export function rangeQuery({ from, to }: StatementRange): string {
  return `from=${from}&to=${to}`;
}
