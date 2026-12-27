/** Floor coverage as a whole percent: 114 means revenue is 114% of the floor. */
export function coveragePercent(revenueCents: number, floorCents: number): number {
  return floorCents > 0 ? Math.round((revenueCents / floorCents) * 100) : 0;
}

/**
 * Coverage in two words: "122% covered" at or above the floor, "18% behind"
 * below it. Never "0% behind" or "100% covered" while still short: a few
 * dollars under is still under.
 */
export function coverageLabel(revenueCents: number, floorCents: number): string {
  const percent = coveragePercent(revenueCents, floorCents);
  if (revenueCents >= floorCents) return `${percent}% covered`;
  return `${Math.max(1, 100 - percent)}% behind`;
}
