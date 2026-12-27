/** The Life vest tabs. Each is a URL (?tab=what-if), so a tab can be linked to and survives refresh. */
export const LIFE_VEST_TABS = [
  { id: "costs", label: "Monthly costs" },
  { id: "one-time", label: "One-time" },
  { id: "what-if", label: "What if" },
] as const;

export type LifeVestTab = (typeof LIFE_VEST_TABS)[number]["id"];

/** Turns ?tab= into a known tab; anything else is the monthly costs. */
export function toLifeVestTab(value: string | undefined): LifeVestTab {
  return LIFE_VEST_TABS.find((t) => t.id === value)?.id ?? "costs";
}

/** Link for a tab: the monthly costs are the bare page. */
export function lifeVestTabHref(tab: LifeVestTab): string {
  return tab === "costs" ? "/life-vest" : `/life-vest?tab=${tab}`;
}
