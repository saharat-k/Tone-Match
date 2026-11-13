import { describe, expect, it } from 'vitest';
import { clamp, getUndertoneFluidPalette, hexToRgb01, parsePaletteWithFallback } from './fluid';

describe('Fluid simulation utilities', () => {
  it('hexToRgb01 converts hex strings into normalized [0, 1] RGB floats', () => {
    expect(hexToRgb01('#ffffff')).toEqual([1, 1, 1]);
    expect(hexToRgb01('#000000')).toEqual([0, 0, 0]);
    const purple = hexToRgb01('#5227FF');
    expect(purple[0]).toBeCloseTo(0.321, 2);
    expect(purple[1]).toBeCloseTo(0.153, 2);
    expect(purple[2]).toBeCloseTo(1.0, 2);
  });

  it('hexToRgb01 handles shorthand or invalid hex gracefully', () => {
    expect(hexToRgb01('')).toEqual([0.5, 0.5, 0.5]);
    expect(hexToRgb01('invalid')).toEqual([0.5, 0.5, 0.5]);
  });

  it('clamp restricts values to min and max boundaries', () => {
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(5, 0, 10)).toBe(5);
  });

  it('parsePaletteWithFallback guarantees at least 2 valid colors', () => {
    expect(parsePaletteWithFallback([])).toHaveLength(3);
    const valid = ['#111111', '#222222'];
    expect(parsePaletteWithFallback(valid)).toEqual(valid);
  });

  it('getUndertoneFluidPalette returns harmonious colors for warm, cool, and neutral', () => {
    const warmPalette = getUndertoneFluidPalette('warm', 4);
    expect(warmPalette).toHaveLength(3);
    expect(warmPalette[0]).toMatch(/^#[0-9a-fA-F]{6}$/);

    const coolPalette = getUndertoneFluidPalette('cool', 2);
    expect(coolPalette).toHaveLength(3);

    const neutralPalette = getUndertoneFluidPalette('neutral', 6);
    expect(neutralPalette).toHaveLength(3);
  });
});
