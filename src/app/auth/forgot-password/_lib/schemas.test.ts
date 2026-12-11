import { describe, expect, it } from "vitest";
import { requestCodeSchema, resetPasswordSchema } from "./schemas";

const valid = {
  email: " Me@Example.com ",
  code: "123 456",
  password: "longenough",
  confirmPassword: "longenough",
};

describe("requestCodeSchema", () => {
  it("trims and lowercases the email", () => {
    expect(requestCodeSchema.parse({ email: " Me@Example.com " }).email).toBe("me@example.com");
  });

  it("rejects a malformed email", () => {
    expect(requestCodeSchema.safeParse({ email: "nope" }).success).toBe(false);
  });
});

describe("resetPasswordSchema", () => {
  it("accepts a pasted code with a space and normalizes the email", () => {
    const out = resetPasswordSchema.parse(valid);
    expect(out.code).toBe("123456");
    expect(out.email).toBe("me@example.com");
  });

  it("rejects codes that aren't 6-10 digits", () => {
    for (const code of ["12345", "abcdef", "12345678901"]) {
      expect(resetPasswordSchema.safeParse({ ...valid, code }).success).toBe(false);
    }
  });

  it("uses signup's password rule", () => {
    const r = resetPasswordSchema.safeParse({ ...valid, password: "short", confirmPassword: "short" });
    expect(r.success).toBe(false);
  });

  it("puts a mismatch on confirmPassword", () => {
    const r = resetPasswordSchema.safeParse({ ...valid, confirmPassword: "different1" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].path).toEqual(["confirmPassword"]);
  });
});
