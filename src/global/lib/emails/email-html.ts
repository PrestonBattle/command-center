/**
 * Studio's colors as hex, for emails only. Email clients ignore our CSS
 * variables and stylesheets, so emails carry their colors inline; this is
 * the one place those values live. All text pairs pass 4.5:1 on `card`.
 */
export const EMAIL_COLORS = {
  page: "#F4F4F5",
  card: "#FFFFFF",
  border: "#E4E4E7",
  text: "#18181B",
  /** 7.7:1 on white. */
  muted: "#52525B",
  /** 6.7:1 on white, and underlined, so it isn't color alone. */
  link: "#1D4ED8",
  button: "#18181B",
  buttonText: "#FFFFFF",
} as const;

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

/**
 * Escapes text for HTML. Client and business names are typed by people, so
 * every value that goes into an email's HTML passes through this.
 */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => ENTITIES[ch]);
}
