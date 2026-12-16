import "server-only";

/** Optional Phase 3 rider Web Push (VAPID) — off by default. */
export function isWebPushEnabled(): boolean {
  return process.env.WEB_PUSH_ENABLED === "true";
}

export async function notifyRiderPush(
  riderId: string,
  title: string,
  body: string,
): Promise<void> {
  void riderId;
  void title;
  void body;
  if (!isWebPushEnabled()) return;
  // Future: web-push library + subscriptions table
}