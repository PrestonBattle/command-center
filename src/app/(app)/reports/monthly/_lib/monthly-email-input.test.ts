import { describe, expect, it } from "vitest";
import type { ClientRow, ClientServiceRow, PaymentRow } from "@/global/types/supabase/types";
import type { DigestData } from "../../../_lib/weekly-digest-input";
import { monthlyEmailInput } from "./monthly-email-input";

const client: ClientRow = { id: "c1", org_id: "o", created_at: "", name: "Maple", website: null, status: "active", source_id: null, signed_on: "2026-01-01", notes: null };
const service: ClientServiceRow = { id: "s1", org_id: "o", client_id: "c1", created_at: "", name: "Retainer", amount_cents: 300_000, interval_months: 1, billing_day: 8, started_on: "2026-01-08", ended_on: null };
// November's payment marked "didn't arrive": a row with no paid_on.
const missed: PaymentRow = { id: "p1", org_id: "o", client_id: "c1", service_id: "s1", created_at: "", amount_cents: 300_000, due_on: "2026-11-08", paid_on: null };

const DATA: DigestData = {
  org: { name: "Nora Studio", tax_reserve_rate: 0.25 },
  today: "2026-12-01",
  clients: [client],
  services: [service],
  payments: [],
  expenses: [],
  purchases: [],
  leads: [],
};

describe("monthlyEmailInput", () => {
  it("reports on the month that just ended", () => {
    const input = monthlyEmailInput(DATA, { appUrl: "https://app.test" });
    expect(input.month).toEqual({ year: 2026, month: 11 });
    expect(input.report.expectedCents).toBe(300_000);
    expect(input.report.receivedCents).toBe(300_000);
    expect(input.unpaid).toEqual([]);
  });

  it("lists a payment marked as not arrived", () => {
    const input = monthlyEmailInput({ ...DATA, payments: [missed] }, { appUrl: "https://app.test" });
    expect(input.report.receivedCents).toBe(0);
    expect(input.unpaid).toEqual([{ clientName: "Maple", serviceName: "Retainer", amountCents: 300_000, dueOn: "2026-11-08" }]);
  });
});
