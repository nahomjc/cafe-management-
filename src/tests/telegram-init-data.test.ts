import { createHmac } from "crypto";
import { describe, expect, it } from "vitest";
import { validateTelegramInitData } from "@/lib/telegram/init-data";

function buildInitData(
  botToken: string,
  fields: Record<string, string>,
): string {
  const params = new URLSearchParams(fields);
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(botToken).digest();
  const hash = createHmac("sha256", secret).update(dataCheckString).digest("hex");
  params.set("hash", hash);
  return params.toString();
}

describe("validateTelegramInitData", () => {
  const token = "123456:ABC-DEF";

  it("accepts valid init data", () => {
    const initData = buildInitData(token, {
      auth_date: String(Math.floor(Date.now() / 1000)),
      user: JSON.stringify({ id: 42, first_name: "Test" }),
    });
    const result = validateTelegramInitData(initData, token);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.userId).toBe(42);
  });

  it("rejects tampered hash", () => {
    const initData = buildInitData(token, {
      auth_date: String(Math.floor(Date.now() / 1000)),
      user: JSON.stringify({ id: 1 }),
    });
    const bad = initData.replace("id", "id2");
    expect(validateTelegramInitData(bad, token).ok).toBe(false);
  });
});