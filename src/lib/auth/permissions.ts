export type StaffRole = "owner" | "cashier" | "kitchen" | "rider";

/** Default landing route after staff sign-in (when no callback URL). */
export function staffHomePath(role: StaffRole): string {
  if (role === "rider") return "/rider";
  if (role === "kitchen") return "/admin/kitchen";
  return "/admin";
}

export const ADMIN_ROUTE_PERMISSIONS: Record<string, StaffRole[]> = {
  "/admin": ["owner", "cashier"],
  "/admin/orders": ["owner", "cashier", "kitchen"],
  "/admin/kitchen": ["owner", "cashier", "kitchen"],
  "/admin/pos": ["owner", "cashier"],
  "/admin/menu": ["owner", "cashier", "kitchen"],
  "/admin/inventory": ["owner", "cashier", "kitchen"],
  "/admin/expenses": ["owner", "cashier"],
  "/admin/reports": ["owner", "cashier"],
  "/admin/payments": ["owner", "cashier"],
  "/admin/closings": ["owner", "cashier"],
  "/admin/staff": ["owner"],
  "/admin/deliveries": ["owner", "cashier"],
  "/admin/riders": ["owner", "cashier"],
  "/admin/customers": ["owner", "cashier"],
  "/admin/notifications": ["owner", "cashier"],
  "/admin/settings": ["owner"],
  "/admin/profile": ["owner", "cashier", "kitchen", "rider"],
};

/** Longest prefix match for nested routes. */
export function rolesForAdminPath(pathname: string): StaffRole[] | null {
  const normalized =
    pathname.endsWith("/") && pathname.length > 1
      ? pathname.slice(0, -1)
      : pathname;
  if (!normalized.startsWith("/admin")) return null;
  const keys = Object.keys(ADMIN_ROUTE_PERMISSIONS).sort(
    (a, b) => b.length - a.length,
  );
  for (const key of keys) {
    if (normalized === key || normalized.startsWith(`${key}/`)) {
      return ADMIN_ROUTE_PERMISSIONS[key] ?? null;
    }
  }
  return ADMIN_ROUTE_PERMISSIONS["/admin"] ?? null;
}

export function canAccessAdminPath(
  pathname: string,
  role: StaffRole | undefined,
): boolean {
  if (!role) return false;
  const allowed = rolesForAdminPath(pathname);
  if (!allowed) return false;
  return allowed.includes(role);
}

export function navItemsForRole(role: StaffRole) {
  const items: { href: string; labelKey: string }[] = [
    { href: "/admin", labelKey: "dashboard" },
    { href: "/admin/orders", labelKey: "orders" },
    { href: "/admin/pos", labelKey: "pos" },
    { href: "/admin/menu", labelKey: "menu" },
    { href: "/admin/inventory", labelKey: "inventory" },
    { href: "/admin/expenses", labelKey: "expenses" },
    { href: "/admin/reports", labelKey: "reports" },
    { href: "/admin/payments", labelKey: "transfers" },
    { href: "/admin/closings", labelKey: "closings" },
    { href: "/admin/deliveries", labelKey: "deliveries" },
    { href: "/admin/riders", labelKey: "riders" },
    { href: "/admin/customers", labelKey: "customers" },
    { href: "/admin/notifications", labelKey: "notifications" },
    { href: "/admin/staff", labelKey: "staff" },
    { href: "/admin/settings", labelKey: "settings" },
  ];
  return items.filter((item) => canAccessAdminPath(item.href, role));
}