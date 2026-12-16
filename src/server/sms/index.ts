import "server-only";
import { getServerEnv } from "@/lib/env";
import { consoleSmsProvider } from "./console";
import type { SmsProvider } from "./types";

let provider: SmsProvider | null = null;

export function getSmsProvider(): SmsProvider {
  if (provider) return provider;
  const { SMS_PROVIDER } = getServerEnv();
  if (SMS_PROVIDER === "ethiosms") {
    throw new Error("EthioSMS driver not implemented; use SMS_PROVIDER=console");
  }
  provider = consoleSmsProvider;
  return provider;
}

export type { SmsProvider, SmsMessage, SmsResult } from "./types";