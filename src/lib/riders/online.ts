/** Matches `/api/delivery/capacity` and dispatch tier-1/2 rider selection. */
export function riderLastSeenFresh(
  lastSeenAt: Date | null | undefined,
  staleMinutes: number,
  nowMs = Date.now(),
): boolean {
  if (lastSeenAt == null) return true;
  return lastSeenAt.getTime() >= nowMs - staleMinutes * 60_000;
}

export function riderCountsForDispatch(
  rider: {
    type: string;
    isActive: boolean;
    presence: string;
    lastSeenAt?: Date | null;
  },
  staleMinutes: number,
  kind: "cafe_bike" | "partner",
): boolean {
  return (
    rider.type === kind &&
    rider.isActive &&
    rider.presence === "available" &&
    riderLastSeenFresh(rider.lastSeenAt ?? null, staleMinutes)
  );
}