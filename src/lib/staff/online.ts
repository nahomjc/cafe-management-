/** Matches admin presence heartbeat and owner team board. */
export function staffLastSeenFresh(
  lastSeenAt: Date | null | undefined,
  staleMinutes: number,
  nowMs = Date.now(),
): boolean {
  if (lastSeenAt == null) return false;
  return lastSeenAt.getTime() >= nowMs - staleMinutes * 60_000;
}

export function formatLastSeenAgo(
  lastSeenAt: Date | null | undefined,
  nowMs = Date.now(),
): string {
  if (lastSeenAt == null) return "Never pinged";
  const sec = Math.floor((nowMs - lastSeenAt.getTime()) / 1000);
  if (sec < 0) return "Just now";
  if (sec < 45) return "Just now";
  if (sec < 90) return "1 min ago";
  if (sec < 3600) return `${Math.floor(sec / 60)} min ago`;
  if (sec < 86400) return `${Math.floor(sec / 3600)} hr ago`;
  return `${Math.floor(sec / 86400)} d ago`;
}

export const STAFF_ROLE_LABELS: Record<string, string> = {
  owner: "Owner",
  cashier: "Cashier",
  kitchen: "Kitchen",
  rider: "Rider",
};