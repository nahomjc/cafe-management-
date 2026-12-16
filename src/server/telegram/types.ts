export interface TelegramSendOpts {
  chatId: string | number;
  text: string;
  parseMode?: "HTML";
  replyMarkup?: unknown;
}

export interface TelegramClient {
  readonly name: string;
  sendMessage(opts: TelegramSendOpts): Promise<{ messageId?: number }>;
  setWebhook?(url: string, secret: string): Promise<void>;
}