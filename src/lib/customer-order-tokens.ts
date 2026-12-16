export const ORDER_TOKENS_KEY = "barachiel-order-tokens";
const CHANGE_EVENT = "barachiel-order-tokens-change";

export function appendOrderToken(token: string) {
  try {
    const raw = localStorage.getItem(ORDER_TOKENS_KEY);
    const list = raw ? (JSON.parse(raw) as string[]) : [];
    localStorage.setItem(
      ORDER_TOKENS_KEY,
      JSON.stringify([token, ...list].slice(0, 20)),
    );
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    /* ignore */
  }
}

export function subscribeOrderTokens(onStoreChange: () => void) {
  const notify = () => onStoreChange();
  window.addEventListener("storage", notify);
  window.addEventListener(CHANGE_EVENT, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(CHANGE_EVENT, notify);
  };
}

/** Stable string for useSyncExternalStore (must not allocate new objects each call). */
export function getOrderTokensSnapshot(): string {
  try {
    return localStorage.getItem(ORDER_TOKENS_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

export function getOrderTokensServerSnapshot(): string {
  return "[]";
}

export function parseOrderTokens(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}