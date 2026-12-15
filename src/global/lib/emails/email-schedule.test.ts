import { describe, expect, it } from "vitest";
import { emailsDue, localNow, type EmailSettings } from "./email-schedule";

const ON: EmailSettings = { timezone: "America/New_York", weekly_digest: true, monthly_report: true, last_digest_on: null, last_monthly_on: null };

describe("localNow", () => {
  it("reads the date and hour in the org's timezone", () => {
    // 03:30 UTC on Dec 15 is still Dec 14 in New York.
    expect(localNow(new Date("2026-12-15T03:30:00Z"), "America/New_York")).toEqual({ date: "2026-12-14", hour: 22 });
  });
});

describe("emailsDue", () => {
  it("sends the weekly email on a Monday from 7am local", () => {
    // Monday Dec 14, 2026: 6am and 7am in New York.
    expect(emailsDue(ON, new Date("2026-12-14T11:00:00Z")).kinds).toEqual([]);
    expect(emailsDue(ON, new Date("2026-12-14T12:00:00Z"))).toEqual({ kinds: ["weekly"], localDate: "2026-12-14" });
  });

  it("doesn't send twice on the same day", () => {
    expect(emailsDue({ ...ON, last_digest_on: "2026-12-14" }, new Date("2026-12-14T15:00:00Z")).kinds).toEqual([]);
  });

  it("sends the monthly email on the 1st, both when the 1st is a Monday", () => {
    expect(emailsDue(ON, new Date("2026-12-01T15:00:00Z")).kinds).toEqual(["monthly"]);
    // Feb 1, 2027 is a Monday.
    expect(emailsDue(ON, new Date("2027-02-01T15:00:00Z")).kinds).toEqual(["weekly", "monthly"]);
  });

  it("respects the switches", () => {
    expect(emailsDue({ ...ON, weekly_digest: false, monthly_report: false }, new Date("2027-02-01T15:00:00Z")).kinds).toEqual([]);
  });

  it("goes by the org's own day, not UTC's", () => {
    // 01:00 UTC Tuesday is still Monday 8pm in New York, but Tuesday in London.
    const now = new Date("2026-12-15T01:00:00Z");
    expect(emailsDue(ON, now).kinds).toEqual(["weekly"]);
    expect(emailsDue({ ...ON, timezone: "Europe/London" }, now).kinds).toEqual([]);
  });
});
