import { describe, expect, it } from "vitest";
import { resendSignupSchema, verifySignupSchema } from "./verify-schema";

describe("verifySignupSchema", () => {
  it("strips spaces from a pasted code and normalizes the email", () => {
    const out = verifySignupSchema.parse({ email: " New@Example.com ", code: "123 456" });
    expect(out).toEqual({ email: "new@example.com", code: "123456" });
  });

  it("rejects codes that aren't 6-10 digits", () => {
    for (const code of ["", "12345", "abc123", "12345678901"]) {
      expect(verifySignupSchema.safeParse({ email: "a@b.co", code }).success).toBe(false);
    }
  });
});

describe("resendSignupSchema", () => {
  it("needs a valid email", () => {
    expect(resendSignupSchema.safeParse({ email: "nope" }).success).toBe(false);
    expect(resendSignupSchema.safeParse({ email: "a@b.co" }).success).toBe(true);
  });
});
