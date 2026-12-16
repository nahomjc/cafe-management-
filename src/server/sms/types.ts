export interface SmsMessage {
  to: string;
  body: string;
  senderId?: string;
  reference?: string;
}

export interface SmsResult {
  ok: boolean;
  providerMessageId?: string;
  error?: string;
}

export interface SmsProvider {
  readonly name: string;
  send(message: SmsMessage): Promise<SmsResult>;
}