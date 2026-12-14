import { describe, expect, it } from "vitest";
import { customPaidSchema, recordPaymentSchema } from "./payment";

const CLIENT = "11111111-1111-4111-8111-111111111111";

describe("recordPaymentSchema", () => {
  it("turns dollars into cents", () => {
    const out = recordPaymentSchema.parse({ clientId: CLIENT, amount: "1,250.50", paid_on: "2026-12-03" });
    expect(out.amount).toBe(125050);
  });

  it("needs a client, an amount above zero and a date", () => {
    const r = recordPaymentSchema.safeParse({ clientId: "", amount: "0", paid_on: "" });
    expect(r.success).toBe(false);
    expect(r.error?.issues.map((i) => i.path[0]).sort()).toEqual(["amount", "clientId", "paid_on"]);
  });
});

describe("customPaidSchema", () => {
  it("keeps the expected payment it belongs to", () => {
    const out = customPaidSchema.parse({ serviceId: CLIENT, dueOn: "2026-12-01", amount: 900, paid_on: "2026-12-05" });
    expect(out).toEqual({ serviceId: CLIENT, dueOn: "2026-12-01", amount: 90000, paid_on: "2026-12-05" });
  });
});
