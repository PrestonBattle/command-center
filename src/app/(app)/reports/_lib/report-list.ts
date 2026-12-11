/** One entry on the Reports page. G19–G21 add theirs here. */
export type ReportEntry = { href: string; title: string; description: string };

/** Every report, in the order the Reports page lists them. */
export const REPORTS: ReportEntry[] = [
  {
    href: "/reports/monthly",
    title: "Monthly summary",
    description: "What came in, what was expected, who still owes, and how the month compares to your floor.",
  },
  {
<<<<<<< HEAD
    href: "/reports/life-vest",
    title: "Life vest",
    description: "Your floor and what it's made of, how much your clients cover, and every monthly cost.",
=======
    href: "/reports/year",
    title: "Year summary",
    description: "Revenue by month and by client for a calendar year. For taxes and your accountant.",
>>>>>>> origin/bot/dev
  },
];
