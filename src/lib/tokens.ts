/**
 * A colour token (e.g. "--c-signal") as [r, g, b] in 0–1, for canvas/WebGL code.
 * Read at `el` when given, so a part inside a card gets the card's colours.
 */
export function tokenRgb(
  name: string,
  fallback: [number, number, number],
  el?: Element | null
): [number, number, number] {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(el ?? document.documentElement).getPropertyValue(name).trim();
  const hex = value.match(/^#([0-9a-f]{6})$/i);
  if (!hex) return fallback;
  const n = parseInt(hex[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
