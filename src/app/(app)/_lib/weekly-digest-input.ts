import { OPEN_STAGES, staleLeads } from "@/global/lib/lead-stages";
import { monthOf } from "@/global/lib/dates";
import { floorInMonth } from "@/global/lib/purchases";
import type { WeeklyDigestInput } from "@/global/lib/emails/weekly-digest";
import type {
  ClientRow,
  ClientServiceRow,
  ExpenseRow,
  LeadRow,
  OrgRow,
  PaymentRow,
  PurchaseRow,
} from "@/global/types/supabase/types";
import { attentionItems } from "./attention";
import { monthMoney } from "./month-money";

/** One business's rows, however they were loaded (signed in, or the scheduled job). */
export type DigestData = {
  org: Pick<OrgRow, "name" | "tax_reserve_rate">;
  firstName?: string | null;
  today: string;
  clients: ClientRow[];
  services: ClientServiceRow[];
  payments: PaymentRow[];
  expenses: ExpenseRow[];
  purchases: PurchaseRow[];
  leads: LeadRow[];
};

/**
 * Works out the weekly email from raw rows, with the same rules as the
 * dashboard (`monthMoney`, `attentionItems`), so the email never disagrees
 * with what the person sees when they click through.
 */
export function weeklyDigestInput(
  data: DigestData,
  links: { appUrl: string; unsubscribeUrl?: string },
): WeeklyDigestInput {
  const { today, clients, services, payments } = data;
  const money = monthMoney({ today, clients, services, payments });
  const floorCents = floorInMonth(data.expenses, data.purchases, monthOf(today), data.org.tax_reserve_rate);
  const open = data.leads.filter((l) => OPEN_STAGES.includes(l.stage));

  return {
    businessName: data.org.name,
    firstName: data.firstName,
    today,
    collectedCents: money.totals.paidCents,
    expectedCents: money.totals.expectedCents,
    floorCents,
    toCheck: money.toCheck.map((p) => ({
      clientName: p.clientName,
      serviceName: p.serviceName,
      amountCents: p.amountCents,
      dueOn: p.dueOn,
    })),
    attention: attentionItems({
      overdue: money.overdue,
      staleLeads: staleLeads(open, today),
      floorCents,
      clientCount: clients.length,
    }).map(({ title, detail, href }) => ({ title, detail, href })),
    ...links,
  };
}
