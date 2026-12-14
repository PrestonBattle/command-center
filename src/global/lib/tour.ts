/** The cookie that remembers this browser has seen (or skipped) the app tour. */
export const TOUR_COOKIE = "cc-tour-seen";

/**
 * One stop on the tour. `href` is the page it needs (the tour navigates
 * there). `targets` are `data-tour` names to point at, first visible one
 * wins (the sidebar on desktop, the tab bar on phones). With no visible
 * target the card is just shown in the middle, so the tour never dead-ends.
 */
export type TourStep = { id: string; href: string; targets: string[]; title: string; body: string };

/**
 * The tour, in order. Every target must always exist, even for a brand-new
 * account with no data (page headers, buttons, tabs), never a table row.
 * Edit these when a feature changes; keep each body to a couple of sentences.
 */
export const TOUR_STEPS: TourStep[] = [
  {
    id: "welcome",
    href: "/",
    targets: [],
    title: "Welcome to Command Center",
    body: "It answers one question: is my business OK this month? Let's walk through the app. It takes about a minute, and you can replay it any time.",
  },
  {
    id: "nav",
    href: "/",
    targets: ["nav", "mobile-nav"],
    title: "Everything is one tap away",
    body: "Dashboard, Clients, Leads, Money, Life vest and Settings. This menu is always here.",
  },
  {
    id: "dashboard",
    href: "/",
    targets: ["page-header"],
    title: "Dashboard",
    body: "Your month at a glance: what's coming in, what needs attention, and how you're doing against your Life vest. Start every day here.",
  },
  {
    id: "clients",
    href: "/clients",
    targets: ["add-client"],
    title: "Add your clients",
    body: "Start here. Add a client and, if they pay you regularly, a retainer: what they pay, how often, and the day of the month. Project clients can skip the retainer.",
  },
  {
    id: "money",
    href: "/money",
    targets: ["page-header"],
    title: "Money",
    body: "Payments count as paid on their due date. A few days later the Dashboard asks \"Did these come in?\". If one didn't arrive, tap Didn't arrive here.",
  },
  {
    id: "leads",
    href: "/leads",
    targets: ["page-header"],
    title: "Leads",
    body: "Keep track of people who might become clients. Move them along the board, and win one to turn it into a client in a click.",
  },
  {
    id: "life-vest",
    href: "/life-vest",
    targets: ["page-tabs", "page-header"],
    title: "Your Life vest",
    body: "The monthly revenue you need to cover your costs and set aside tax. Set it up here, then watch your income stay above it.",
  },
  {
    id: "reports",
    href: "/",
    targets: ["reports"],
    title: "Reports",
    body: "Monthly, yearly and per-client summaries. Save any of them as a PDF or download the numbers as a spreadsheet.",
  },
  {
    id: "settings",
    href: "/settings",
    targets: ["page-tabs"],
    title: "Settings",
    body: "Your business details, how you sign in, the look of the app (try a theme) and a download of your data.",
  },
  {
    id: "replay",
    href: "/",
    targets: ["tour-button"],
    title: "That's the tour",
    body: "Want it again? Choose App tour in the sidebar (on a phone, it's under Settings → Account). Found a bug, or want something added? Report a bug or idea sits right below it. Now go add your first client.",
  },
];

/** The step index after moving `by` steps, kept inside the tour. */
export function moveStep(current: number, by: number, total: number = TOUR_STEPS.length): number {
  return Math.min(Math.max(current + by, 0), total - 1);
}
