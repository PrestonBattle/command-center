import "server-only";

import { scheduleForMonth } from "@/global/lib/billing";
import { floorInMonth } from "@/global/lib/purchases";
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
    report: buildMonthlyReport({ month, rows, payments: data.received, clients: data.clients, leads, floorCents: floorInMonth(data.expenses, data.purchases, month, data.org.tax_reserve_rate) }),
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
