"use server";

import { revalidatePath } from "next/cache";
import { getCurrentOrg, getDataLayer, type DataLayer } from "@/global/data";
import { invalid, type ActionResult } from "@/global/lib/action-result";
import { attempt } from "@/global/lib/attempt";
import { todayIso } from "@/global/lib/dates";
import { saveOneOffPayment } from "@/global/lib/record-payment";
import { customPaidSchema, recordPaymentSchema } from "@/global/lib/schemas/payment";
import { markPaidSchema, paymentIdSchema } from "./_lib/schemas";

/** Pages that show payments or totals built from them. */
function refresh() {
  revalidatePath("/money");
  revalidatePath("/");
  revalidatePath("/clients", "layout");
}

/**
 * Saves an expected payment as received. The client comes from the service
 * on the server, never from the browser. Upserts on (service_id, due_on),
 * so double-clicking can't record it twice, and re-recording with another
 * amount corrects it.
 */
async function savePaid(
  dl: DataLayer,
  p: { serviceId: string; dueOn: string; paidOn: string; amountCents?: number },
): Promise<void> {
  const service = await dl.clientServices.get(p.serviceId);
  if (!service) throw new Error("Service not found");
  await dl.payments.upsert(
    [
      {
        client_id: service.client_id,
        service_id: service.id,
        amount_cents: p.amountCents ?? service.amount_cents,
        due_on: p.dueOn,
        paid_on: p.paidOn,
      },
    ],
    "service_id,due_on",
  );
}

/** "Mark paid": the expected amount, received today. */
export async function markPaid(input: unknown): Promise<ActionResult> {
  const parsed = markPaidSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);

  const failed = await attempt("money:mark-paid", async () => {
    const [dl, org] = await Promise.all([getDataLayer(), getCurrentOrg()]);
    await savePaid(dl, { ...parsed.data, paidOn: todayIso(org.timezone) });
  });
  if (failed) return failed;
  refresh();
  return { ok: true };
}

/** "Paid a different amount": an expected payment with its own amount and date. */
export async function markPaidCustom(input: unknown): Promise<ActionResult> {
  const parsed = customPaidSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { serviceId, dueOn, amount, paid_on } = parsed.data;

  const failed = await attempt("money:mark-paid-custom", async () => {
    await savePaid(await getDataLayer(), { serviceId, dueOn, paidOn: paid_on, amountCents: amount });
  });
  if (failed) return failed;
  refresh();
  return { ok: true };
}

/** "Record payment" on Money: a one-off payment from any client. */
export async function recordPayment(input: unknown): Promise<ActionResult> {
  const parsed = recordPaymentSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const failed = await attempt("money:record-payment", async () => {
    await saveOneOffPayment(await getDataLayer(), parsed.data);
  });
  if (failed) return failed;
  refresh();
  return { ok: true };
}

/** Undoes "Mark paid": deletes the payment, so it's expected again. */
export async function undoPayment(paymentId: unknown): Promise<ActionResult> {
  const parsed = paymentIdSchema.safeParse(paymentId);
  if (!parsed.success) return { ok: false, formError: "Unknown payment." };
  const failed = await attempt("money:undo", async () => {
    await (await getDataLayer()).payments.remove(parsed.data);
  });
  if (failed) return failed;
  refresh();
  return { ok: true };
}
