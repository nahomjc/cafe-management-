import type { ComponentProps } from "react";
import type { Badge } from "@/components/ui/badge";

type BadgeTone = NonNullable<ComponentProps<typeof Badge>["tone"]>;

export function trackStatusPresentation(
  status: string,
  isDelivery: boolean,
): { headline: string; subtitle: string; tone: BadgeTone } {
  const map: Record<
    string,
    { headline: string; subtitle: string; tone: BadgeTone }
  > = {
    pending: {
      headline: "Order received",
      subtitle: "We're reviewing your order",
      tone: "new",
    },
    accepted: {
      headline: "Confirmed",
      subtitle: "The cafe accepted your order",
      tone: "preparing",
    },
    preparing: {
      headline: "In the kitchen",
      subtitle: "Your items are being prepared",
      tone: "preparing",
    },
    ready: {
      headline: isDelivery ? "Ready for pickup" : "Ready for you",
      subtitle: isDelivery
        ? "Waiting for a rider to head your way"
        : "Come by when you're ready",
      tone: "preparing",
    },
    out_for_delivery: {
      headline: "On the way",
      subtitle: "Your rider is heading to you",
      tone: "success",
    },
    completed: {
      headline: "Delivered",
      subtitle: "Enjoy your order",
      tone: "success",
    },
    cancelled: {
      headline: "Cancelled",
      subtitle: "This order was cancelled",
      tone: "danger",
    },
    rejected: {
      headline: "Not accepted",
      subtitle: "The cafe could not fulfil this order",
      tone: "danger",
    },
  };

  return (
    map[status] ?? {
      headline: status.replace(/_/g, " "),
      subtitle: "Order update",
      tone: "muted",
    }
  );
}

export function trackStatusBadgeLabel(status: string): string {
  return status.replace(/_/g, " ");
}