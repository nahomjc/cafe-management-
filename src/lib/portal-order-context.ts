/** Session context after scanning an in-café QR (table menu). */

export type PortalOrderContext = {
  source: "qr_menu";
  orderType: "dine_in" | "takeaway";
  tableNumber?: string;
};

const STORAGE_KEY = "barachiel.portal.order";

export function readPortalOrderContext(): PortalOrderContext | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PortalOrderContext;
    if (parsed?.source !== "qr_menu") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function savePortalOrderContext(ctx: PortalOrderContext) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(ctx));
}

export function clearPortalOrderContext() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(STORAGE_KEY);
}

export function tableFromQuery(
  params: Pick<URLSearchParams, "get">,
): string | undefined {
  const raw = params.get("table") ?? params.get("t");
  if (!raw) return undefined;
  const trimmed = raw.trim().slice(0, 20);
  return trimmed.length > 0 ? trimmed : undefined;
}