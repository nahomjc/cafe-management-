/** Scaffold only — disabled unless CUSTOMER_OTP_ENABLED=true (Phase 3). */
export function isCustomerOtpEnabled(): boolean {
  return process.env.CUSTOMER_OTP_ENABLED === "true";
}

export async function sendCheckoutOtp(phone: string): Promise<void> {
  void phone;
  if (!isCustomerOtpEnabled()) {
    throw new Error("CUSTOMER_OTP_DISABLED");
  }
  // Future: SmsProvider.send with console/ethiosms driver
}

export async function verifyCheckoutOtp(
  phone: string,
  code: string,
): Promise<boolean> {
  void phone;
  void code;
  if (!isCustomerOtpEnabled()) return true;
  return false;
}