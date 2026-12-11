import "server-only";

import { getCurrentOrg } from "@/global/data";
import { scheduleForMonth } from "@/global/lib/billing";
import { todayIso } from "@/global/lib/dates";
import { earlierOverdue } from "../../../_lib/earlier-overdue";
import { loadBusiness } from "../../../_lib/load-business";
import type { MoneyMonth } from "../../../money/_server/queries";
import { buildMonthlyReport, type MonthlyReport } from "../_lib/monthly-report";

/** An unpaid payment from an earlier month, for the report's overdue list. */
export type OverdueLine = { clientName: string; serviceName: string; dueOn: string; amountCents: number };

/** The monthly summary, plus (for the current month) what's still owed from before. */
export type MonthlyReportView = { report: MonthlyReport; earlier: OverdueLine[] };

/** One month for the report page and its CSV. */
export async function getMonthlyReport({ month, isCurrent }: MoneyMonth): Promise<MonthlyReportView> {
  const data = await loadBusiness();
  const leads = await data.dl.leads.list();
  const scheduleInput = { today: data.today, clients: data.clients, services: data.services, payments: data.payments };
  const rows = scheduleForMonth({ ...scheduleInput, month });

  return {
    report: buildMonthlyReport({ month, rows, payments: data.payments, clients: data.clients, leads, floorCents: data.floorCents }),
    // Only "now" has a meaningful backlog, the same rule as the Money page.
    earlier: isCurrent
      ? earlierOverdue(month, scheduleInput).map((r) => ({
          clientName: r.clientName,
          serviceName: r.serviceName,
          dueOn: r.dueOn,
          amountCents: r.amountCents,
        }))
      : [],
  };
}

/** The business name and today's date for a report's header. Free: the org is cached per request. */
export async function getReportHeader(): Promise<{ businessName: string; generatedOn: string }> {
  const org = await getCurrentOrg();
  const today = todayIso(org.timezone);
  return {
    businessName: org.name,
    generatedOn: new Date(`${today}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }),
  };
}
