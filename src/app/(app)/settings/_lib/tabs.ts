/** The Settings tabs. Each is a URL (?tab=account), so a tab can be linked to and survives refresh. */
export const SETTINGS_TABS = [
  { id: "business", label: "Business" },
  { id: "account", label: "Account" },
  { id: "appearance", label: "Appearance" },
  { id: "notifications", label: "Notifications" },
  { id: "data", label: "Data" },
] as const;

export type SettingsTab = (typeof SETTINGS_TABS)[number]["id"];

/** Turns ?tab= into a known tab; anything else is Business, the first. */
export function toSettingsTab(value: string | undefined): SettingsTab {
  return SETTINGS_TABS.find((t) => t.id === value)?.id ?? "business";
}

/** Link for a tab: Business is the bare page. */
export function settingsTabHref(tab: SettingsTab): string {
  return tab === "business" ? "/settings" : `/settings?tab=${tab}`;
}
