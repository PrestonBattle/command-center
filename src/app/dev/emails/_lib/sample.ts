import type { WeeklyDigestInput } from "@/global/lib/emails/weekly-digest";

/* Sample data only: /dev never touches the database or sends anything. */

const APP_URL = "https://app.example.com";
const UNSUBSCRIBE_URL = `${APP_URL}/unsubscribe?t=sample`;

/** A normal week: some payments to confirm and a few things to look at. */
export const SAMPLE_WEEK: WeeklyDigestInput = {
  businessName: "Nora Studio",
  firstName: "Nora",
  today: "2026-12-14",
  collectedCents: 640_000,
  expectedCents: 1_150_000,
  floorCents: 980_000,
  toCheck: [
    { clientName: "Maple Bakery", serviceName: "Retainer", amountCents: 250_000, dueOn: "2026-12-05" },
    { clientName: "Harbor Dental", serviceName: "Website care", amountCents: 90_000, dueOn: "2026-12-10" },
  ],
  attention: [
    { title: "Cedar Yoga owes $1,800", detail: "2 payments · oldest due Oct 28", href: "/money" },
    { title: "3 leads haven't moved in 14+ days", detail: "Longest: 31 days · follow up or mark them lost", href: "/leads" },
  ],
  appUrl: APP_URL,
  unsubscribeUrl: UNSUBSCRIBE_URL,
};

/** A quiet week below the floor: nothing to confirm, nothing to look at. */
export const SAMPLE_QUIET_WEEK: WeeklyDigestInput = {
  ...SAMPLE_WEEK,
  collectedCents: 300_000,
  expectedCents: 700_000,
  toCheck: [],
  attention: [],
};
