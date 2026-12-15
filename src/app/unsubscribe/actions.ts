"use server";

import { z } from "zod";
import { unsubscribeOrg } from "@/global/data/admin";
import type { ActionResult } from "@/global/lib/action-result";
import { attempt } from "@/global/lib/attempt";
import { readToken } from "./_lib/read-token";

const schema = z.object({ token: z.string().max(500) });

/**
 * Turns off the email an unsubscribe link names. No sign-in: the signed
 * token is the permission, and all it can ever do is switch an email off.
 * A button press, not the page load, does it, because mail scanners open
 * every link in an email and would otherwise unsubscribe people.
 */
export async function unsubscribe(input: unknown): Promise<ActionResult> {
  const parsed = schema.safeParse(input);
  const target = parsed.success ? readToken(parsed.data.token) : null;
  if (!target) return { ok: false, formError: "This unsubscribe link isn't valid. Change your emails in Settings instead." };

  const failed = await attempt("emails:unsubscribe", () => unsubscribeOrg(target.orgId, target.kind));
  return failed ?? { ok: true };
}
