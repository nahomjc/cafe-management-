/** Normalize Ethiopian mobiles to E.164 +2519… or +2517… */
export function normalizeEthiopianPhone(input: string): string | null {
  const digits = input.replace(/\D/g, "");
  if (digits.startsWith("251")) {
    const rest = digits.slice(3);
    if ((rest.startsWith("9") || rest.startsWith("7")) && rest.length === 9) {
      return `+251${rest}`;
    }
    return null;
  }
  if ((digits.startsWith("09") || digits.startsWith("07")) && digits.length === 10) {
    return `+251${digits.slice(1)}`;
  }
  if ((digits.startsWith("9") || digits.startsWith("7")) && digits.length === 9) {
    return `+251${digits}`;
  }
  return null;
}

export function isValidEthiopianPhone(input: string): boolean {
  return normalizeEthiopianPhone(input) !== null;
}