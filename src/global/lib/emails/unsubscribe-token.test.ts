import { describe, expect, it } from "vitest";
import { createUnsubscribeToken, readUnsubscribeToken } from "./unsubscribe-token";

const SECRET = "test-secret";
const ORG = "6f1c2d3e-0000-4000-8000-000000000001";

describe("unsubscribe tokens", () => {
  it("round-trips the org and the email", () => {
    const token = createUnsubscribeToken(ORG, "weekly", SECRET);
    expect(readUnsubscribeToken(token, SECRET)).toEqual({ orgId: ORG, kind: "weekly" });
  });

  it("rejects a token signed with another secret or edited", () => {
    const token = createUnsubscribeToken(ORG, "monthly", SECRET);
    expect(readUnsubscribeToken(token, "other")).toBeNull();
    const [, sig] = token.split(".");
    const forged = `${Buffer.from("someone-else:monthly").toString("base64url")}.${sig}`;
    expect(readUnsubscribeToken(forged, SECRET)).toBeNull();
  });

  it("rejects junk", () => {
    expect(readUnsubscribeToken("", SECRET)).toBeNull();
    expect(readUnsubscribeToken("abc", SECRET)).toBeNull();
    expect(readUnsubscribeToken("a.b.c", SECRET)).toBeNull();
  });
});
