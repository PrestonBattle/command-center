import { describe, expect, it } from "vitest";
import { buildWeeklyDigest, type WeeklyDigestInput } from "./weekly-digest";

const BASE: WeeklyDigestInput = {
  businessName: "Nora Studio",
  firstName: "Nora",
  today: "2026-12-14",
  collectedCents: 450_000,
  expectedCents: 900_000,
  floorCents: 600_000,
  toCheck: [],
  attention: [],
  appUrl: "https://app.test",
  unsubscribeUrl: "https://app.test/unsubscribe?t=abc",
};

describe("buildWeeklyDigest", () => {
  it("leads with this month's money in the subject", () => {
    expect(buildWeeklyDigest(BASE).subject).toBe("Your week: $4,500 of $9,000 collected in December 2026");
  });

  it("says a quiet week is quiet", () => {
    const { text } = buildWeeklyDigest(BASE);
    expect(text).toContain("Nothing needs you this week.");
    expect(text).not.toContain("DID THESE ARRIVE?");
  });

  it("compares expected to the floor, both ways", () => {
    expect(buildWeeklyDigest(BASE).text).toContain("Expected covers your floor: 150%");
    expect(buildWeeklyDigest({ ...BASE, expectedCents: 450_000 }).text).toContain("Expected is $1,500 short of your floor (75%)");
    expect(buildWeeklyDigest({ ...BASE, floorCents: 0 }).text).not.toContain("floor");
  });

  it("asks about assumed payments and links to Money", () => {
    const { text, html } = buildWeeklyDigest({
      ...BASE,
      toCheck: [{ clientName: "Maple", serviceName: "Retainer", amountCents: 150_000, dueOn: "2026-12-08" }],
    });
    expect(text).toContain("- Maple · Retainer: $1,500 (Due Dec 8)");
    expect(html).toContain('href="https://app.test/money"');
    expect(text).not.toContain("Nothing needs you");
  });

  it("turns attention paths into full links", () => {
    const { html } = buildWeeklyDigest({
      ...BASE,
      attention: [{ title: "Maple owes $1,500", detail: "Was due Oct 1", href: "/money" }],
    });
    expect(html).toContain('<a href="https://app.test/money" style="color:#1D4ED8">Maple owes $1,500</a>');
  });

  it("escapes names people typed", () => {
    const { html } = buildWeeklyDigest({ ...BASE, businessName: "Tom & <b>Jerry</b>" });
    expect(html).toContain("Tom &amp; &lt;b&gt;Jerry&lt;/b&gt;");
    expect(html).not.toContain("<b>Jerry</b>");
  });

  it("puts the unsubscribe link in both versions, and leaves it out when there isn't one", () => {
    const withLink = buildWeeklyDigest(BASE);
    expect(withLink.text).toContain("Unsubscribe: https://app.test/unsubscribe?t=abc");
    expect(withLink.html).toContain("Unsubscribe</a>");
    expect(buildWeeklyDigest({ ...BASE, unsubscribeUrl: undefined }).text).not.toContain("Unsubscribe");
  });
});
