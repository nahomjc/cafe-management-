import { describe, expect, it } from "vitest";
import { PaymentProofRequiredError } from "@/lib/payments/errors";

describe("PaymentProofRequiredError", () => {
  it("exposes stable code", () => {
    const e = new PaymentProofRequiredError();
    expect(e.code).toBe("PAYMENT_PROOF_REQUIRED");
  });
});