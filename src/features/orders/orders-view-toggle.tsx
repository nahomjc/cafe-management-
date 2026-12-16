import { AdminViewToggle } from "@/components/admin/admin-view-toggle";

export function OrdersViewToggle() {
  return (
    <AdminViewToggle basePath="/admin/orders" ariaLabel="Orders layout" />
  );
}