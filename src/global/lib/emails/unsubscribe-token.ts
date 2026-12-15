import { createHmac, timingSafeEqual } from "node:crypto";
import type { EmailKind } from "./email-schedule";

/*
 * The token in an email's unsubscribe link: which org and which email,
 * signed so nobody can turn off someone else's emails by guessing an id.
 * It never expires (an old email's link should still work) and only ever
 * turns an email off, so a leaked link can't do more than that.
 */

const KINDS: EmailKind[] = ["weekly", "monthly"];

const sign = (payload: string, secret: string) => createHmac("sha256", secret).update(payload).digest("base64url");

/** A signed token for one org's weekly or monthly email. */
export function createUnsubscribeToken(orgId: string, kind: EmailKind, secret: string): string {
  const payload = Buffer.from(`${orgId}:${kind}`).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

/** The org and email a token names, or null if it's malformed or the signature is wrong. */
export function readUnsubscribeToken(token: string, secret: string): { orgId: string; kind: EmailKind } | null {
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return null;

  const expected = Buffer.from(sign(payload, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;

  const [orgId, kind] = Buffer.from(payload, "base64url").toString().split(":");
  const known = KINDS.find((k) => k === kind);
  return orgId && known ? { orgId, kind: known } : null;
}
