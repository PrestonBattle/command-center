import { describe, expect, it } from "vitest";
import { changeEmailSchema, changePasswordSchema } from "./sign-in-schemas";

const ok = { current: "old-password", password: "new-password", confirm: "new-password" };

describe("changePasswordSchema", () => {
  it("accepts a new password that matches its confirmation", () => {
    expect(changePasswordSchema.safeParse(ok).success).toBe(true);
  });

  it("puts a mismatch on confirm", () => {
    const r = changePasswordSchema.safeParse({ ...ok, confirm: "different1" });
    expect(r.error?.issues[0].path).toEqual(["confirm"]);
  });

  it("rejects reusing the current password", () => {
    const r = changePasswordSchema.safeParse({ ...ok, password: "old-password", confirm: "old-password" });
    expect(r.error?.issues.map((i) => i.path[0])).toContain("password");
  });

  it("uses signup's length rule", () => {
    expect(changePasswordSchema.safeParse({ ...ok, password: "short", confirm: "short" }).success).toBe(false);
  });
});

describe("changeEmailSchema", () => {
  it("trims and lowercases", () => {
    expect(changeEmailSchema.parse({ email: " New@Example.com " }).email).toBe("new@example.com");
  });

  it("rejects a malformed address", () => {
    expect(changeEmailSchema.safeParse({ email: "nope" }).success).toBe(false);
  });
});
