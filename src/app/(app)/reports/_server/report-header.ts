import "server-only";

import { getCurrentOrg } from "@/global/data";
import { todayIso } from "@/global/lib/dates";

/** The business name and today's date for a report's header. Free: the org is cached per request. */
export async function getReportHeader(): Promise<{ businessName: string; generatedOn: string }> {
  const org = await getCurrentOrg();
  const today = todayIso(org.timezone);
  return {
    businessName: org.name,
    generatedOn: new Date(`${today}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }),
  };
}
