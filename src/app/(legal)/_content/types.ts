/** One titled section of a legal page: a heading and its paragraphs. */
export type LegalSection = { heading: string; paragraphs: string[] };

/**
 * A legal page's words, kept apart from its markup so they can be edited
 * without touching components. `{{PLACEHOLDERS}}` are Preston's to fill.
 */
export type LegalDoc = {
  title: string;
  description: string;
  /** "YYYY-MM-DD", shown as "Last updated". */
  updated: string;
  sections: LegalSection[];
};
