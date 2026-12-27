import { describe, expect, it } from "vitest";
import type { ClientRow, ClientServiceRow, LeadRow } from "@/global/types/supabase/types";
import { weeklyDigestInput, type DigestData } from "./weekly-digest-input";

const client: ClientRow = { id: "c1", org_id: "o", created_at: "", name: "Maple", website: null, status: "active", source_id: null, signed_on: "2026-01-01", notes: null };
const service: ClientServiceRow = { id: "s1", org_id: "o", client_id: "c1", created_at: "", name: "Retainer", amount_cents: 300_000, interval_months: 1, billing_day: 8, started_on: "2026-01-08", ended_on: null };
const lead: LeadRow = { id: "l1", org_id: "o", created_at: "", name: "Granite CPA", contact_name: null, email: null, phone: null, stage: "contacted", stage_changed_at: "2026-11-01T00:00:00Z", estimated_monthly_cents: null, source_id: null, converted_client_id: null };

const DATA: DigestData = {
  org: { name: "Nora Studio", tax_reserve_rate: 0.25 },
  firstName: "Nora",
  today: "2026-12-14",
  clients: [client],
  services: [service],
  payments: [],
  expenses: [],
  purchases: [],
  leads: [lead],
};

describe("weeklyDigestInput", () => {
  it("uses the dashboard's rules for money, payments to confirm and attention", () => {
    const input = weeklyDigestInput(DATA, { appUrl: "https://app.test" });
    expect(input.collectedCents).toBe(300_000);
    expect(input.expectedCents).toBe(300_000);
    // Due Dec 8, unconfirmed, 6 days ago: inside the "did it arrive?" window.
    expect(input.toCheck).toEqual([{ clientName: "Maple", serviceName: "Retainer", amountCents: 300_000, dueOn: "2026-12-08" }]);
    expect(input.attention.map((a) => a.title)).toEqual(["Your floor isn't set", "Granite CPA hasn't moved in 43 days"]);
    expect(input.appUrl).toBe("https://app.test");
  });
});
