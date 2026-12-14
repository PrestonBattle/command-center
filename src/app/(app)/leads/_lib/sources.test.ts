import { describe, expect, it } from "vitest";
import { findSourceByName, sourceStats } from "./sources";

const SOURCES = [
  { id: "a", name: "Referral" },
  { id: "b", name: "Instagram" },
  { id: "c", name: "Website" },
];

describe("sourceStats", () => {
  it("counts leads and wins per source, best first, skipping empty sources", () => {
    const stats = sourceStats(
      [
        { source_id: "b", stage: "new", converted_client_id: null },
        { source_id: "b", stage: "lost", converted_client_id: null },
        { source_id: "a", stage: "won", converted_client_id: null },
        { source_id: "a", stage: "won", converted_client_id: "client-1" },
        { source_id: null, stage: "won", converted_client_id: null },
      ],
      SOURCES,
    );
    expect(stats).toEqual([
      { id: "a", name: "Referral", leads: 2, won: 2 },
      { id: "b", name: "Instagram", leads: 2, won: 0 },
    ]);
  });
});

describe("findSourceByName", () => {
  it("matches ignoring case and spaces", () => {
    expect(findSourceByName(SOURCES, "  instagram ")?.id).toBe("b");
    expect(findSourceByName(SOURCES, "TikTok")).toBeUndefined();
  });
});
