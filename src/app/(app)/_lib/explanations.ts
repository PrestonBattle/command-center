import { OVERDUE_LOOKBACK_MONTHS } from "./earlier-overdue";

/**
 * What each dashboard number means, in plain words, for the "?" tips.
 * Kept together so the wording stays consistent and is easy to edit.
 */
export const DASHBOARD_TIPS = {
  collected:
    "Payments counted as received this month: ones whose date has passed (unless you said they didn't arrive) and ones you marked paid. \"Expected\" is everything your clients' services have due this month.",
  overdue: `Payments you marked as not arrived, from this month and the ${OVERDUE_LOOKBACK_MONTHS} before it. Mark them paid on Money once the money arrives.`,
  pipeline:
    "What your open leads (New, Contacted and Proposal) would add each month if they all signed. Uses your own estimates, so it's a best case.",
} as const;
