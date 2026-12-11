/** One entry on the Reports page. G19–G21 add theirs here. */
export type ReportEntry = {
  href: string;
  title: string;
  description: string;
  /** The button's words when it isn't "Open", e.g. when the report starts elsewhere. */
  actionLabel?: string;
};

/** Every report, in the order the Reports page lists them. */
export const REPORTS: ReportEntry[] = [
  {
    href: "/reports/monthly",
    title: "Monthly summary",
    description: "What came in, what was expected, who still owes, and how the month compares to your floor.",
  },
  {
    href: "/reports/year",
    title: "Year summary",
    description: "Revenue by month and by client for a calendar year. For taxes and your accountant.",
  },
  {
    href: "/reports/life-vest",
    title: "Life vest",
    description: "Your floor and what it's made of, how much your clients cover, and every monthly cost.",
  },
  {
    // A statement is for one client, so it starts from that client's page.
    href: "/clients",
    title: "Client statement",
    description: "Services, payments received and anything outstanding for one client, to send them. Open a client and choose Statement.",
    actionLabel: "Choose a client",
  },
];
