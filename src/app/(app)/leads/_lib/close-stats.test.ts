import { describe, expect, it } from "vitest";
import { closeStats } from "./close-stats";

const TODAY = "2026-12-11";
const lead = (stage: "new" | "won" | "lost", created: string, changed: string) => ({
  stage,
  created_at: `${created}T10:00:00Z`,
  stage_changed_at: `${changed}T10:00:00Z`,
});

describe("closeStats", () => {
  it("has nothing to measure when no lead closed", () => {
    expect(closeStats([lead("new", "2026-12-01", "2026-12-01")], TODAY)).toEqual({
      won: 0, lost: 0, winRate: null, avgDaysToWin: null,
    });
  });

  it("is 100% when every closed lead was won, with the average days to win", () => {
    const s = closeStats([lead("won", "2026-11-01", "2026-11-11"), lead("won", "2026-11-01", "2026-11-21")], TODAY);
    expect(s.winRate).toBe(1);
    expect(s.avgDaysToWin).toBe(15);
  });

  it("counts won over won plus lost, and skips leads closed before the window", () => {
    const s = closeStats([
      lead("won", "2026-10-01", "2026-11-01"),
      lead("lost", "2026-10-01", "2026-11-05"),
      lead("lost", "2026-10-01", "2026-11-06"),
      lead("won", "2026-01-01", "2026-02-01"),
    ], TODAY);
    expect(s).toMatchObject({ won: 1, lost: 2, avgDaysToWin: 31 });
    expect(s.winRate).toBeCloseTo(1 / 3);
  });
});
