const STAFF_EMAIL_DOMAIN = "staff.barachiel.local";

export function staffEmailFromUsername(username: string): string {
  const trimmed = username.trim().toLowerCase();
  const asUsername = usernameFromStaffEmail(trimmed);
  if (asUsername != null) return trimmed;
  return `${trimmed}@${STAFF_EMAIL_DOMAIN}`;
}

export function usernameFromStaffEmail(email: string): string | null {
  const lower = email.toLowerCase();
  const suffix = `@${STAFF_EMAIL_DOMAIN}`;
  if (!lower.endsWith(suffix)) return null;
  return lower.slice(0, -suffix.length);
}