/** The Life vest tabs. Each is a URL (?tab=costs), so a tab can be linked to and survives refresh. */
export const LIFE_VEST_TABS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "costs", label: "Monthly costs" },
] as const;

export type LifeVestTab = (typeof LIFE_VEST_TABS)[number]["id"];

/** Turns ?tab= into a known tab; anything else is the dashboard. */
export function toLifeVestTab(value: string | undefined): LifeVestTab {
  return value === "costs" ? "costs" : "dashboard";
}

/** Link for a tab: the dashboard is the bare page. */
export function lifeVestTabHref(tab: LifeVestTab): string {
  return tab === "dashboard" ? "/life-vest" : `/life-vest?tab=${tab}`;
}
