/** Reads a whole number from the URL, falling back when it is missing, invalid or out of range. */
export function parsePositiveInt(value: string | undefined, fallback: number, max: number): number {
  if (!value || !/^\d+$/.test(value)) return fallback;
  const number = Number(value);
  return number >= 1 && number <= max ? number : fallback;
}
