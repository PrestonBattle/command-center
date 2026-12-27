import "server-only";

import { getCurrentOrg, getDataLayer } from "@/global/data";
import { getCurrentMember } from "@/global/data/user";
import { revenueByClient, scheduleTotals, type ScheduledPayment } from "@/global/lib/billing";
import { todayIso } from "@/global/lib/dates";
import { sumExpenses } from "@/global/lib/floor";
import { OPEN_STAGES, staleLeads } from "@/global/lib/lead-stages";
import { greeting, hourIn } from "../_lib/greeting";
import { loadBusiness } from "../_lib/load-business";
import { monthMoney } from "../_lib/month-money";

/** The money side of the dashboard: this month's schedule and the Snapshot's inputs. */
export type BusinessView = {
  totals: ReturnType<typeof scheduleTotals>;
  /** Unpaid and past due, this month and recent months. */
  overdue: ScheduledPayment[];
  /** This month's payments not yet paid. */
  upcoming: ScheduledPayment[];
  /** Assumed-paid payments old enough to ask "did this come in?" about. */
  toCheck: ScheduledPayment[];
  floorCents: number;
  clientCount: number;
  /** The Snapshot's inputs, in dollars (the panel works in dollars). */
  snapshot: {
    personal: number;
    business: number;
    taxRate: number;
    revenue: number;
    oneTime: number;
    topClientName?: string;
    topClientMrr?: number;
  };
};

/** The leads side: the pipeline stat and stale leads for Needs attention. */
export type PipelineView = {
  openCount: number;
  pipelineCents: number;
  staleLeads: { name: string; days: number }[];
};

/**
 * "Good evening, Nora". The page awaits this for its title: it reads only
 * the org and member, which the app layout already loaded (both cached per
 * request), so it costs nothing.
 */
export async function getGreetingTitle(): Promise<string> {
  const [org, member] = await Promise.all([getCurrentOrg(), getCurrentMember()]);
  const name = member?.first_name;
  return `${greeting(hourIn(org.timezone))}${name ? `, ${name}` : ""}`;
}

/** This month's money and the Snapshot's inputs. Shared by three sections. */
export async function getBusinessView(): Promise<BusinessView> {
  const data = await loadBusiness();
  const money = monthMoney({ today: data.today, clients: data.clients, services: data.services, payments: data.payments });
  const { personalCents, businessCents } = sumExpenses(data.costs);
  const topClient = revenueByClient(data.clients, data.services, data.today)[0];

  return {
    totals: money.totals,
    overdue: money.overdue,
    upcoming: money.rows.filter((r) => r.status !== "paid"),
    toCheck: money.toCheck,
    floorCents: data.floorCents,
    clientCount: data.clients.length,
    snapshot: {
      personal: personalCents / 100,
      business: businessCents / 100,
      taxRate: data.org.tax_reserve_rate * 100,
      revenue: data.revenueCents / 100,
      oneTime: (data.floorCents - data.baseFloorCents) / 100,
      topClientName: topClient?.name,
      topClientMrr: topClient ? topClient.monthlyCents / 100 : undefined,
    },
  };
}

/** Open leads, what they're worth monthly, and which have gone stale. */
export async function getPipelineView(): Promise<PipelineView> {
  const [org, dl] = await Promise.all([getCurrentOrg(), getDataLayer()]);
  const leads = await dl.leads.list();
  const today = todayIso(org.timezone);
  const open = leads.filter((l) => OPEN_STAGES.includes(l.stage));

  return {
    openCount: open.length,
    pipelineCents: open.reduce((t, l) => t + (l.estimated_monthly_cents ?? 0), 0),
    staleLeads: staleLeads(open, today),
  };
}
