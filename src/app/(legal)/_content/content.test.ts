import { describe, expect, it } from "vitest";
import { formatLongDate } from "@/global/lib/dates";
import { PRIVACY } from "./privacy";
import { TERMS } from "./terms";

describe("legal pages", () => {
  it("formats the last-updated date in full", () => {
    expect(formatLongDate("2026-12-11")).toBe("December 11, 2026");
  });

  it("has unique section headings, which are also React keys", () => {
    for (const doc of [TERMS, PRIVACY]) {
      const headings = doc.sections.map((s) => s.heading);
      expect(new Set(headings).size).toBe(headings.length);
    }
  });

  it("keeps placeholders marked, so none ships looking like a real name", () => {
    const text = JSON.stringify([TERMS, PRIVACY]);
    expect(text).toMatch(/\{\{COMPANY_NAME\}\}/);
    expect(text).not.toMatch(/\{\{[^}]*$/m);
  });
});
