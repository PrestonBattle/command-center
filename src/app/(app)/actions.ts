"use server";

import { cookies } from "next/headers";
import type { ActionResult } from "@/global/lib/action-result";
import { TOUR_COOKIE } from "@/global/lib/tour";

const ONE_YEAR = 60 * 60 * 24 * 365;

/**
 * Remembers that this browser has seen the app tour, so it doesn't pop up
 * again. A cookie, not a database column, like the theme: nothing here is
 * worth a schema change, and the worst case (a new device) is seeing a
 * one-minute tour once more. No getDataLayer() and no attempt().
 */
export async function markTourSeen(): Promise<ActionResult> {
  (await cookies()).set(TOUR_COOKIE, "1", { path: "/", maxAge: ONE_YEAR, sameSite: "lax" });
  return { ok: true };
}
