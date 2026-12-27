import { Plus_Jakarta_Sans } from "next/font/google";

/**
 * The app's one typeface, for body text and headings alike. A geometric sans
 * with a tall x-height, picked over Geist (Dec 27) because Geist read as a
 * generic AI app. A variable font, so every weight comes from a single file.
 * It has real tabular figures, so amounts using `tabular-nums` still line up.
 * The variable is named for its job, not the font: trying another typeface
 * is a change to this file only.
 */
export const appFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-app",
  display: "swap",
});
