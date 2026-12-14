import "server-only";

import { getCurrentOrg } from "@/global/data";
import { monthOf, todayIso } from "@/global/lib/dates";
import { loadBusiness } from "../../../_lib/load-business";
import { buildYearReport, parseYearParam, type YearReport } from "../_lib/year-report";

/** The year a request asks for (?year=), plus whether it's this year. Cheap: the org is cached per request. */
export async function getReportYear(param: string | undefined): Promise<{ year: number; currentYear: number }> {
  const org = await getCurrentOrg();
  const currentYear = monthOf(todayIso(org.timezone)).year;
  return { year: parseYearParam(param, currentYear), currentYear };
}

/** One calendar year of cash in, for the year summary page and its CSV. */
export async function getYearReport(year: number): Promise<YearReport> {
  const data = await loadBusiness();
  return buildYearReport({
    year,
    today: data.thisMonth,
    payments: data.received,
    clients: data.clients,
    floorCents: data.floorCents,
  });
}
