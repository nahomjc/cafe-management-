import { describe, expect, it, afterEach } from "vitest";
import {
  isCustomerOtpEnabled,
  verifyCheckoutOtp,
} from "@/lib/customer-otp";

describe("customer OTP scaffold", () => {
  const prev = process.env.CUSTOMER_OTP_ENABLED;

  afterEach(() => {
    process.env.CUSTOMER_OTP_ENABLED = prev;
  });

  it("is disabled by default", async () => {
    delete process.env.CUSTOMER_OTP_ENABLED;
    expect(isCustomerOtpEnabled()).toBe(false);
    expect(await verifyCheckoutOtp("+251911", "1234")).toBe(true);
  });
});