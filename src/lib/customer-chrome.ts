/** Routes where the fixed customer top bar is hidden (checkout focus, track). */
export const CUSTOMER_CHROME_HIDDEN_PREFIXES = [
  "/checkout",
  "/track",
  "/m",
] as const;

export function isCustomerChromeHidden(pathname: string) {
  return CUSTOMER_CHROME_HIDDEN_PREFIXES.some((p) => pathname.startsWith(p));
}

/** Sticky offset below the fixed customer app chrome (mobile tab shell). */
export const CUSTOMER_HEADER_STICKY_TOP =
  "top-[calc(3.5rem+env(safe-area-inset-top,0px))] lg:top-16";

/** Rider / standalone shells — no bar above the page header. */
export const APP_HEADER_STICKY_TOP =
  "top-[env(safe-area-inset-top,0px)]";

/** Class for `CustomerHeader` sticky `top` based on route chrome. */
export function customerHeaderStickyTop(pathname: string): string {
  if (isCustomerChromeHidden(pathname) || pathname.startsWith("/rider")) {
    return APP_HEADER_STICKY_TOP;
  }
  return CUSTOMER_HEADER_STICKY_TOP;
}