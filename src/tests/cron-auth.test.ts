import { describe, expect, it } from "vitest";
import { authorizeCronWithSecret } from "@/lib/cron-auth";

const SECRET = "test-secret-at-least-32-chars-long!!";

describe("authorizeCronWithSecret", () => {
  it("rejects missing bearer", () => {
    const req = new Request("http://localhost/api/cron/tick");
    expect(authorizeCronWithSecret(SECRET, req)).toBe(false);
  });

  it("accepts valid bearer", () => {
    const req = new Request("http://localhost/api/cron/tick", {
      headers: { Authorization: `Bearer ${SECRET}` },
    });
    expect(authorizeCronWithSecret(SECRET, req)).toBe(true);
  });
});