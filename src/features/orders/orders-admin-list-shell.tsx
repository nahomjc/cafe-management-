"use client";

import { useSearchParams } from "next/navigation";
import type { OrderRow } from "@/features/orders/orders-admin-list";
import { OrdersAdminList } from "@/features/orders/orders-admin-list";

export function OrdersAdminListShell({ rows }: { rows: OrderRow[] }) {
  const params = useSearchParams();
  const view = params.get("view") === "compact" ? "compact" : "cards";
  return <OrdersAdminList rows={rows} view={view} />;
}