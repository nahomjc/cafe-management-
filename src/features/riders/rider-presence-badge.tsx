import { Badge } from "@/components/ui/badge";
import {
  riderLastSeenFresh,
} from "@/lib/riders/online";

const LABELS: Record<string, string> = {
  offline: "Offline",
  available: "Available",
  on_delivery: "On delivery",
};

export function RiderPresenceBadge({
  presence,
  lastSeenAt,
  staleMinutes = 5,
}: {
  presence: string;
  lastSeenAt?: string | Date | null;
  staleMinutes?: number;
}) {
  const seen =
    lastSeenAt == null
      ? null
      : lastSeenAt instanceof Date
        ? lastSeenAt
        : new Date(lastSeenAt);

  const staleAvailable =
    presence === "available" &&
    seen != null &&
    !riderLastSeenFresh(seen, staleMinutes);

  const tone = staleAvailable
    ? "muted"
    : presence === "available"
      ? "success"
      : presence === "on_delivery"
        ? "preparing"
        : "muted";

  const label = staleAvailable
    ? "Stale — not on checkout"
    : (LABELS[presence] ?? presence.replaceAll("_", " "));

  return (
    <Badge tone={tone} title={staleAvailable ? "Rider must go online in the rider app or use Go online in admin (refreshes every few minutes)." : undefined}>
      {label}
    </Badge>
  );
}