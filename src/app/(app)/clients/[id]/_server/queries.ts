import "server-only";

import { notFound } from "next/navigation";
import { cache } from "react";
import { getCurrentOrg, getDataLayer } from "@/global/data";
import { effectivePayments } from "@/global/lib/effective-payments";
import { todayIso } from "@/global/lib/dates";
import type { ActivityRow, ClientRow, ClientServiceRow, ContactRow, PaymentRow } from "@/global/types/supabase/types";
import { tagsByClient, type TagChip } from "../../_lib/client-tags";
import { clientIdSchema } from "../../_lib/schemas";

/** One client's services, contacts and received payments. */
export type ClientDetails = {
  services: ClientServiceRow[];
  contacts: ContactRow[];
  /** Only payments actually received. */
  payments: PaymentRow[];
  today: string;
};

/**
 * The client row, or a real 404. The page awaits this one (one row, fast):
 * the title is the client's name, and a missing client must be a 404 before
 * anything streams, not an empty page that says 200.
 */
export const getClient = cache(async (id: string): Promise<ClientRow> => {
  if (!clientIdSchema.safeParse(id).success) notFound();
  const dl = await getDataLayer();
  const client = await dl.clients.get(id);
  if (!client) notFound();
  return client;
});

/** The client's services, contacts and payments, shared by the three panels. */
export async function getClientDetails(id: string): Promise<ClientDetails> {
  const [org, dl] = await Promise.all([getCurrentOrg(), getDataLayer()]);
  const [contacts, services, payments, clients] = await Promise.all([
    dl.contacts.list(), dl.clientServices.list(), dl.payments.list(), dl.clients.list(),
  ]);
  const today = todayIso(org.timezone);
  // Assumed-paid payments count as received here too (see effectivePayments).
  const received = effectivePayments({ today, clients, services, payments });
  return {
    services: services.filter((s) => s.client_id === id),
    contacts: contacts.filter((c) => c.client_id === id),
    payments: received.filter((p) => p.client_id === id && p.paid_on),
    today,
  };
}

/**
 * When this client was won from a lead, if they were. The board drops old
 * wins, so this is where that history stays visible.
 */
export async function getWonFromLeadOn(id: string): Promise<string | null> {
  const dl = await getDataLayer();
  const leads = await dl.leads.list();
  return leads.find((l) => l.converted_client_id === id)?.stage_changed_at.slice(0, 10) ?? null;
}

/** Notes and logged events for one client, for the timeline. */
export async function getClientActivities(id: string): Promise<ActivityRow[]> {
  const dl = await getDataLayer();
  const activities = await dl.activities.list();
  return activities.filter((a) => a.client_id === id);
}

/** The client's tags, plus every other tag name to suggest when adding one. */
export type ClientTagsView = { tags: TagChip[]; suggestions: string[] };

/** Tags for the client page: theirs, and the org's others as suggestions. */
export async function getClientTags(id: string): Promise<ClientTagsView> {
  const dl = await getDataLayer();
  const [allTags, links] = await Promise.all([dl.tags.list(), dl.clientTags.listForClient(id)]);
  const tags = tagsByClient(links, allTags).get(id) ?? [];
  const have = new Set(tags.map((t) => t.id));
  const suggestions = allTags.filter((t) => !have.has(t.id)).map((t) => t.name).sort((a, b) => a.localeCompare(b));
  return { tags, suggestions };
}
