/** The cookie that remembers this browser has seen (or skipped) the app tour. */
export const TOUR_COOKIE = "cc-tour-seen";

/** Which icon a tour step wears; the dialog maps each name to a Tabler icon. */
export type TourIcon = "welcome" | "lifevest" | "clients" | "money" | "leads" | "more";

/** One screen of the tour. Plain words, no jargon: the reader just signed up. */
export type TourStep = { id: string; icon: TourIcon; title: string; body: string };

/** The tour, in order. Keep each body to a couple of sentences. */
export const TOUR_STEPS: TourStep[] = [
  {
    id: "welcome",
    icon: "welcome",
    title: "Welcome to Command Center",
    body: "It answers one question: is my business OK this month? This tour takes about a minute, and you can replay it any time from the sidebar.",
  },
  {
    id: "life-vest",
    icon: "lifevest",
    title: "Your Life vest",
    body: "This is the monthly revenue you need to cover your costs and set aside tax. Tune it on the Life vest page, then watch your income stay above it.",
  },
  {
    id: "clients",
    icon: "clients",
    title: "Clients and what they pay",
    body: "Add a client with what they pay and how often. Each client has services (a retainer, a project), and every expected payment comes from them.",
  },
  {
    id: "money",
    icon: "money",
    title: "Payments mostly take care of themselves",
    body: "A payment counts as paid on its due date. A few days later the Dashboard asks \"Did these come in?\". Tap No for any that didn't, or use Didn't arrive on the Money page.",
  },
  {
    id: "leads",
    icon: "leads",
    title: "Leads",
    body: "Keep track of people who might become clients. Move them along the board, and when you win one they turn into a client in a click.",
  },
  {
    id: "more",
    icon: "more",
    title: "Reports and settings",
    body: "Reports (from the Dashboard) give you monthly, yearly and per-client summaries you can save as PDF. Settings has your business details, themes and a data export.",
  },
];

/** The step index after moving `by` steps, kept inside the tour. */
export function moveStep(current: number, by: number, total: number = TOUR_STEPS.length): number {
  return Math.min(Math.max(current + by, 0), total - 1);
}
