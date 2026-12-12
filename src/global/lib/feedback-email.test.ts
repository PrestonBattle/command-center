import { describe, expect, it } from "vitest";
import { buildFeedbackEmail } from "./feedback-email";

const sender = { email: "pat@example.com", page: "/money" };

describe("buildFeedbackEmail", () => {
  it("labels the type, who sent it and the page", () => {
    const mail = buildFeedbackEmail({ kind: "bug", message: "Total is wrong", page: "/money" }, sender);
    expect(mail.subject).toBe("[Bug] Total is wrong");
    expect(mail.replyTo).toBe("pat@example.com");
    expect(mail.text).toContain("Total is wrong");
    expect(mail.text).toContain("Type: Bug");
    expect(mail.text).toContain("From: pat@example.com");
    expect(mail.text).toContain("Page: /money");
  });

  it("keeps the subject to one short line", () => {
    const long = `${"a".repeat(100)}\nsecond line`;
    const mail = buildFeedbackEmail({ kind: "feature", message: long, page: "" }, { email: "a@b.co", page: "" });
    expect(mail.subject).not.toContain("\n");
    expect(mail.subject.startsWith("[Feature idea] ")).toBe(true);
    expect(mail.subject.length).toBeLessThanOrEqual(80);
    expect(mail.text).toContain("Page: unknown");
  });
});
