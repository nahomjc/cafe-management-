import { createHmac, timingSafeEqual } from "crypto";

export function validateTelegramInitData(
  initData: string,
  botToken: string,
  maxAgeSec = 86_400,
): { ok: true; userId?: number } | { ok: false; reason: string } {
  if (!initData || !botToken) {
    return { ok: false, reason: "missing" };
  }
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return { ok: false, reason: "no_hash" };
  params.delete("hash");
  const dataCheckString = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");
  const secret = createHmac("sha256", "WebAppData")
    .update(botToken)
    .digest();
  const computed = createHmac("sha256", secret)
    .update(dataCheckString)
    .digest("hex");
  if (hash.length !== computed.length) return { ok: false, reason: "bad_hash" };
  try {
    if (!timingSafeEqual(Buffer.from(hash), Buffer.from(computed))) {
      return { ok: false, reason: "bad_hash" };
    }
  } catch {
    return { ok: false, reason: "bad_hash" };
  }
  const authDate = Number(params.get("auth_date"));
  if (Number.isFinite(authDate) && maxAgeSec > 0) {
    const age = Math.floor(Date.now() / 1000) - authDate;
    if (age > maxAgeSec) return { ok: false, reason: "expired" };
  }
  const userRaw = params.get("user");
  let userId: number | undefined;
  if (userRaw) {
    try {
      const user = JSON.parse(userRaw) as { id?: number };
      userId = user.id;
    } catch {
      return { ok: false, reason: "bad_user" };
    }
  }
  return { ok: true, userId };
}