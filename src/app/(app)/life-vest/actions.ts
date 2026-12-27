"use server";

import { revalidatePath } from "next/cache";
import { getCurrentOrg, getDataLayer } from "@/global/data";
import { invalid, type ActionResult } from "@/global/lib/action-result";
import { attempt } from "@/global/lib/attempt";
import { todayIso } from "@/global/lib/dates";
import { saveFloorData } from "@/global/lib/save-floor";
import { floorSchema } from "@/global/lib/schemas/floor";
import { purchaseSchema, toPurchaseColumns } from "./_lib/purchase-schema";

/** Saves edited expenses, tax rate and estimate. Same write as onboarding step 2. */
export async function updateFloor(input: unknown): Promise<ActionResult> {
  const parsed = floorSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const failed = await attempt("life-vest:update-floor", async () => {
    await saveFloorData(await getDataLayer(), parsed.data);
  });
  if (failed) return failed;
  revalidatePath("/life-vest");
  revalidatePath("/");
  return { ok: true };
}

/** A purchase moves the floor, which every signed-in page may show. */
function refresh(): ActionResult {
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Adds a one-time or financed purchase. */
export async function addPurchase(input: unknown): Promise<ActionResult> {
  const parsed = purchaseSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const failed = await attempt("life-vest:add-purchase", async () => {
    await (await getDataLayer()).purchases.insert(toPurchaseColumns(parsed.data));
  });
  return failed ?? refresh();
}

/** Saves changes to a purchase. Its paid-off date stays unless it's no longer financed. */
export async function editPurchase(id: string, input: unknown): Promise<ActionResult> {
  const parsed = purchaseSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const failed = await attempt("life-vest:edit-purchase", async () => {
    await (await getDataLayer()).purchases.update(id, toPurchaseColumns(parsed.data));
  });
  return failed ?? refresh();
}

/** Marks a financed purchase paid off as of today in the org's timezone, or undoes it. */
export async function setPaidOff(id: string, paidOff: boolean): Promise<ActionResult> {
  const failed = await attempt("life-vest:paid-off", async () => {
    const [org, dl] = await Promise.all([getCurrentOrg(), getDataLayer()]);
    await dl.purchases.update(id, { paid_off_on: paidOff ? todayIso(org.timezone) : null });
  });
  return failed ?? refresh();
}

/** Deletes a purchase for good. */
export async function removePurchase(id: string): Promise<ActionResult> {
  const failed = await attempt("life-vest:remove-purchase", async () => {
    await (await getDataLayer()).purchases.remove(id);
  });
  return failed ?? refresh();
}
