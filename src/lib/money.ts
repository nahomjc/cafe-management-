/** Format integer santim as ETB (1 ETB = 100 santim). */
export function formatETB(santim: number): string {
  const abs = Math.abs(santim);
  const birr = Math.floor(abs / 100);
  const rem = abs % 100;
  const sign = santim < 0 ? "-" : "";
  if (rem === 0) {
    return `${sign}ETB ${birr}`;
  }
  return `${sign}ETB ${birr}.${rem.toString().padStart(2, "0")}`;
}

export function etbToSantim(etb: number): number {
  return Math.round(etb * 100);
}

export function parseETBInput(input: string): number | null {
  const trimmed = input.replace(/ETB\s*/gi, "").trim();
  if (!trimmed) return null;
  const num = Number(trimmed);
  if (Number.isNaN(num)) return null;
  return etbToSantim(num);
}