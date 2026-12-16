import { timingSafeEqual } from "crypto";

export function authorizeCronWithSecret(
  secret: string | undefined,
  request: Request,
): boolean {
  if (!secret) return false;
  const auth = request.headers.get("authorization");
  if (!auth?.startsWith("Bearer ")) return false;
  const token = auth.slice(7);
  if (token.length !== secret.length) return false;
  try {
    return timingSafeEqual(Buffer.from(token), Buffer.from(secret));
  } catch {
    return false;
  }
}

export function authorizeCron(request: Request): boolean {
  return authorizeCronWithSecret(process.env.CRON_SECRET, request);
}