"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { toggleMenuItemAvailability } from "@/features/menu/actions";

export function ToggleMenuItem({
  itemId,
  available,
}: {
  itemId: string;
  available: boolean;
}) {
  const [pending, start] = useTransition();
  return (
    <Button
      size="sm"
      variant="outline"
      loading={pending}
      onClick={() =>
        start(() => toggleMenuItemAvailability(itemId, !available))
      }
    >
      {available ? "Mark unavailable" : "Mark available"}
    </Button>
  );
}