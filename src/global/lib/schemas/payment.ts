import { z } from "zod";
import { isoDateField, positiveMoney } from "./fields";

/**
 * A payment recorded by hand: what came in and when. Used for one-off
 * payments (no service) and for "Paid a different amount" on an expected one.
 */
const received = {
  amount: positiveMoney,
  paid_on: isoDateField,
};

/** A one-off payment from a client, with no service behind it. Money and the client page. */
export const recordPaymentSchema = z.object({
  clientId: z.uuid("Pick a client"),
  ...received,
});

/** An expected payment that came in at its own amount or on its own date. */
export const customPaidSchema = z.object({
  serviceId: z.uuid("Unknown service"),
  dueOn: isoDateField,
  ...received,
});

/** Form values for recordPaymentSchema: dollars as typed. */
export type RecordPaymentValues = { clientId: string; amount: number | string; paid_on: string };

/** Form values for customPaidSchema. */
export type CustomPaidValues = { serviceId: string; dueOn: string; amount: number | string; paid_on: string };
