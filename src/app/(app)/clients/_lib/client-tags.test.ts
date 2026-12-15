import { describe, expect, it } from "vitest";
import { findTagByName, hasTag, normalizeTagName, tagsByClient } from "./client-tags";

const TAGS = [
  { id: "t1", name: "VIP" },
  { id: "t2", name: "Retainer" },
];

describe("client tags", () => {
  it("normalizes spacing", () => {
    expect(normalizeTagName("  big   spender ")).toBe("big spender");
  });

  it("finds a tag by name, ignoring case and spacing", () => {
    expect(findTagByName(TAGS, " vip ")?.id).toBe("t1");
    expect(findTagByName(TAGS, "new")).toBeUndefined();
  });

  it("groups tags by client, sorted, skipping unknown tags", () => {
    const map = tagsByClient(
      [
        { client_id: "c1", tag_id: "t1" },
        { client_id: "c1", tag_id: "t2" },
        { client_id: "c2", tag_id: "gone" },
      ],
      TAGS,
    );
    expect(map.get("c1")?.map((t) => t.name)).toEqual(["Retainer", "VIP"]);
    expect(map.get("c2")).toBeUndefined();
  });

  it("filters by tag name in any case; no filter keeps everyone", () => {
    expect(hasTag([{ id: "t1", name: "VIP" }], "vip")).toBe(true);
    expect(hasTag([], "vip")).toBe(false);
    expect(hasTag([], "")).toBe(true);
  });
});
