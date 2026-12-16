/** Routes where the fixed customer top bar is hidden (checkout focus, track). */
export const CUSTOMER_CHROME_HIDDEN_PREFIXES = [
  "/checkout",
  "/track",
  "/m",
] as const;

export function isCustomerChromeHidden(pathname: string) {
  return CUSTOMER_CHROME_HIDDEN_PREFIXES.some((p) => pathname.startsWith(p));
}

/** Sticky offset below the fixed app chrome (mobile); below desktop header on lg+. */
export const CUSTOMER_HEADER_STICKY_TOP =
  "top-[calc(3.5rem+env(safe-area-inset-top,0px))] lg:top-16";