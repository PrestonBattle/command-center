/**
 * The color themes. Each id matches a `[data-theme]` block in
 * global/styles/themes.css, theme-studio.css or theme-ink-paper.css; Harbor is the plain `:root`
 * values in globals.css. Studio is the default (Dec 11: Preston wanted a
 * workspace feel over glass). For launch (Dec 14) the picker offers only
 * Studio, Harbor and Ink. Harbor deep, Harbor night and Paper are off the
 * list but their CSS blocks stay, so one line here brings any of them back;
 * a device still set to one of them falls back to Studio.
 * Swatches are only for the picker's preview chips.
 */
export const THEMES = [
  {
    id: "studio",
    label: "Studio",
    description: "Clean white and soft grey, with black buttons. No glass.",
    swatches: ["#FFFFFF", "#EDEDEF", "#18181B"],
  },
  {
    id: "harbor",
    label: "Harbor",
    description: "Cool mist and powder blue, with harbor-blue buttons.",
    swatches: ["#DCE6EC", "#F5E6E4", "#2C4D63"],
  },
  {
    id: "ink",
    label: "Ink",
    description: "Harbor night blue with clean black cards and white buttons.",
    swatches: ["#1C3142", "#0A0A0B", "#FFFFFF"],
  },
] as const;

export type ThemeId = (typeof THEMES)[number]["id"];

export const THEME_IDS = THEMES.map((t) => t.id) as [ThemeId, ...ThemeId[]];

export const DEFAULT_THEME: ThemeId = "studio";

/** Name of the cookie that remembers the choice, per device. */
export const THEME_COOKIE = "cc-theme";

/**
 * Turns whatever is in the cookie into a known theme. A cookie can hold
 * anything (a removed theme like "sunset", a hand-edited value), so unknown
 * means default.
 */
export function toThemeId(value: string | undefined): ThemeId {
  return THEME_IDS.find((id) => id === value) ?? DEFAULT_THEME;
}
