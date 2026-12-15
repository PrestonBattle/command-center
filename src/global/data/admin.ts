import "server-only";

import { createAdminClient } from "@/app/supabase/admin";
import type { EmailKind } from "../lib/emails/email-schedule";
import type { MemberRow, OrgRow } from "../types/supabase/types";
import { createDataLayer } from "./index";
import { toDbError } from "./errors";
import { TABLES } from "./tables";

/*
 * Service-role access for work that runs with nobody signed in: the
 * scheduled emails and the unsubscribe link. The service role skips RLS,
 * so everything here is scoped by an org id the caller already trusts
 * (from the job's own query, or a signed unsubscribe token). Never call
 * this from a page or an action that has a signed-in user: use
 * getDataLayer() there.
 */

/** A business that should hear from us, and who to write to. */
export type EmailRecipient = { org: OrgRow; owner: Pick<MemberRow, "id" | "first_name"> };

/** Finished-onboarding orgs with either email switched on, each with its owner. */
export async function listEmailRecipients(): Promise<EmailRecipient[]> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from(TABLES.orgs)
    .select(`*, ${TABLES.members}(id, first_name, role)`)
    .not("onboarding_completed_at", "is", null)
    .or("weekly_digest.eq.true,monthly_report.eq.true");
  if (error) throw toDbError(error, "list email recipients");

  type Row = OrgRow & { members: Pick<MemberRow, "id" | "first_name" | "role">[] };
  return ((data ?? []) as Row[]).flatMap(({ members, ...org }) => {
    const owner = members.find((m) => m.role === "owner");
    return owner ? [{ org, owner: { id: owner.id, first_name: owner.first_name } }] : [];
  });
}

/**
 * The owner's sign-in email from Supabase Auth, the address they confirmed
 * (members.email can lag behind after they change it in Settings).
 */
export async function ownerEmail(userId: string): Promise<string | null> {
  const { data, error } = await createAdminClient().auth.admin.getUserById(userId);
  if (error) throw toDbError(error, "owner email");
  return data.user?.email ?? null;
}

/** The normal data layer for one org, over the service role. */
export function adminDataLayer(orgId: string, memberId: string) {
  return createDataLayer(createAdminClient(), orgId, memberId);
}

const SWITCH: Record<EmailKind, "weekly_digest" | "monthly_report"> = {
  weekly: "weekly_digest",
  monthly: "monthly_report",
};

/** Turns one email off for an org, from a verified unsubscribe token. */
export async function unsubscribeOrg(orgId: string, kind: EmailKind): Promise<void> {
  const { error } = await createAdminClient()
    .from(TABLES.orgs)
    .update({ [SWITCH[kind]]: false })
    .eq("id", orgId);
  if (error) throw toDbError(error, "unsubscribe");
}
