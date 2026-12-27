import { scheduleForMonth } from "@/global/lib/billing";
import { addMonths, monthOf } from "@/global/lib/dates";
import { effectivePayments } from "@/global/lib/effective-payments";
import type { MonthlyEmailInput } from "@/global/lib/emails/monthly-email";
import { floorInMonth } from "@/global/lib/purchases";
import type { DigestData } from "../../../_lib/weekly-digest-input";
import { buildMonthlyReport } from "./monthly-report";

/**
 * Works out the email on the 1st from raw rows: last month's report, built
 * by the same `buildMonthlyReport` as the printable report it links to, so
 * the email and the report always show the same numbers.
 */
export function monthlyEmailInput(
  data: DigestData,
  links: { appUrl: string; unsubscribeUrl?: string },
): MonthlyEmailInput {
  const { today, clients, services, payments } = data;
  const month = addMonths(monthOf(today), -1);
  const rows = scheduleForMonth({ month, today, clients, services, payments });
  const report = buildMonthlyReport({
    month,
    rows,
    payments: effectivePayments({ today, clients, services, payments }),
    clients,
    leads: data.leads,
    floorCents: floorInMonth(data.expenses, data.purchases, month, data.org.tax_reserve_rate),
  });

  return {
    businessName: data.org.name,
    firstName: data.firstName,
    month,
    report,
    unpaid: rows
      .filter((r) => r.status === "overdue")
      .map((r) => ({ clientName: r.clientName, serviceName: r.serviceName, amountCents: r.amountCents, dueOn: r.dueOn })),
    ...links,
  };
}
