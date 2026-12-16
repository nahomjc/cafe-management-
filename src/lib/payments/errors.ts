export class PaymentProofRequiredError extends Error {
  code = "PAYMENT_PROOF_REQUIRED" as const;
  constructor() {
    super("Payment proof required for transfer deliveries");
  }
}