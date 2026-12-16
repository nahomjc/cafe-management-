import { Badge } from "@/components/ui/badge";

const LABELS: Record<string, string> = {
  offline: "Offline",
  available: "Available",
  on_delivery: "On delivery",
};

export function RiderPresenceBadge({ presence }: { presence: string }) {
  const tone =
    presence === "available"
      ? "success"
      : presence === "on_delivery"
        ? "preparing"
        : "muted";
  return (
    <Badge tone={tone}>{LABELS[presence] ?? presence.replaceAll("_", " ")}</Badge>
  );
}