import type { MonkLevel, Undertone } from './contracts';
import { MONK_SCALE } from './color';

/**
 * Normalizes a hex string (e.g. "#FF9FFC" or "FF9FFC") to RGB floats in [0, 1].
 */
export function hexToRgb01(hex: string): [number, number, number] {
  if (!hex || typeof hex !== 'string') return [0.5, 0.5, 0.5];
  const cleaned = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return [0.5, 0.5, 0.5];
  }
  const num = parseInt(cleaned, 16);
  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;
  return [r, g, b];
}

/**
 * Restricts a number to within the specified [min, max] range.
 */
export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Ensures that a palette contains at least two valid hex colors.
 */
export function parsePaletteWithFallback(colors?: string[]): string[] {
  const fallback = ['#5227FF', '#FF9FFC', '#B19EEF'];
  if (!colors || !Array.isArray(colors) || colors.length === 0) {
    return fallback;
  }
  const valid = colors.filter((c) => typeof c === 'string' && /^#?[0-9a-fA-F]{6}$/.test(c.trim()));
  if (valid.length < 2) {
    return fallback;
  }
  return valid.map((c) => (c.startsWith('#') ? c : `#${c}`));
}

/**
 * Returns an ambient fluid palette tailored to an undertone and Monk skin depth.
 */
export function getUndertoneFluidPalette(undertone: Undertone, monkLevel: MonkLevel): string[] {
  const monk = MONK_SCALE.find((m) => m.level === monkLevel) ?? MONK_SCALE[3];
  const baseSkinHex = monk.hex;

  switch (undertone) {
    case 'warm':
      return [baseSkinHex, '#F39A84', '#D48378'];
    case 'cool':
      return [baseSkinHex, '#D87093', '#B19EEF'];
    case 'neutral':
    default:
      return [baseSkinHex, '#EAD8C7', '#4A7259'];
  }
}
