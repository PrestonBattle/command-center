import { describe, expect, it } from "vitest";
import type { PaymentRow } from "@/global/types/supabase/types";
import { oneOffsForMonth } from "./one-offs";

const row = (p: Partial<PaymentRow>): PaymentRow => ({
  id: "p", org_id: "o", client_id: "c1", service_id: null, created_at: "", amount_cents: 1000, due_on: "2026-12-01", paid_on: "2026-12-01", ...p,
});

describe("oneOffsForMonth", () => {
  it("keeps paid payments with no service in the month, newest first", () => {
    const out = oneOffsForMonth(
      [
        row({ id: "a", paid_on: "2026-12-02" }),
        row({ id: "b", paid_on: "2026-12-20" }),
        row({ id: "service", service_id: "s1", paid_on: "2026-12-05" }),
        row({ id: "november", paid_on: "2026-11-30" }),
      ],
      [{ id: "c1", name: "Acme" }],
      { year: 2026, month: 12 },
    );
    expect(out.map((p) => p.id)).toEqual(["b", "a"]);
    expect(out[0]).toMatchObject({ clientName: "Acme", amountCents: 1000, paidOn: "2026-12-20" });
  });
});
