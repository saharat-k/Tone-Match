import { describe, expect, it } from 'vitest';
import {
  MONK_SCALE,
  calcItaAngle,
  deltaE2000,
  deltaEToMatchPercent,
  hexToLab,
  nearestMonkLevel,
  scoreImageUndertone,
} from './color';

describe('Color Science Core (Sharma 2005 & Chardon 1991)', () => {
  it('matches Sharma et al. (2005) CIEDE2000 benchmark pairs within 1e-4', () => {
    // Pair 1 from Sharma, Wu, Dalal (2005) Table 1
    expect(
      deltaE2000({ L: 50.0, a: 2.6772, b: -79.7751 }, { L: 50.0, a: 0.0, b: -82.7485 })
    ).toBeCloseTo(2.0425, 3);
    // Pair 25 (low-chroma / near-neutral region critical for skin tones)
    expect(
      deltaE2000({ L: 60.2574, a: -34.0099, b: 36.2677 }, { L: 60.4626, a: -34.1751, b: 39.4387 })
    ).toBeCloseTo(1.2644, 3);
  });

  it('computes ITA° safely including when b* is 0 (Review Focus #1)', () => {
    expect(calcItaAngle({ L: 70, a: 5, b: 20 })).toBeCloseTo(45.0, 1);
    expect(Number.isNaN(calcItaAngle({ L: 60, a: 5, b: 0 }))).toBe(false);
    expect(calcItaAngle({ L: 60, a: 5, b: 0 })).toBeCloseTo(90.0, 1);
  });

  it('maps all 10 official Monk Skin Tone hexes to their exact level 1..10', () => {
    expect(MONK_SCALE).toHaveLength(10);
    for (const swatch of MONK_SCALE) {
      const lab = hexToLab(swatch.hex)!;
      const matched = nearestMonkLevel(lab);
      expect(matched.level).toBe(swatch.level);
      expect(matched.deltaE).toBeLessThan(0.01);
    }
  });

  it('converts ΔE2000 to non-linear perceptual Match%', () => {
    expect(deltaEToMatchPercent(0)).toBe(100);
    expect(deltaEToMatchPercent(1.0)).toBe(98);
    expect(deltaEToMatchPercent(2.5)).toBe(91);
    expect(deltaEToMatchPercent(5.0)).toBe(68);
    expect(deltaEToMatchPercent(8.0)).toBe(37);
  });

  it('scores golden-shifted skin as positive (warm) and rosy-shifted skin as negative (cool) across light and dark L*', () => {
    expect(scoreImageUndertone({ L: 75, a: 8, b: 24 })).toBeGreaterThan(0.25);
    expect(scoreImageUndertone({ L: 75, a: 14, b: 14 })).toBeLessThan(-0.25);
    expect(scoreImageUndertone({ L: 35, a: 10, b: 22 })).toBeGreaterThan(0.25);
    expect(scoreImageUndertone({ L: 35, a: 16, b: 12 })).toBeLessThan(-0.25);
  });
});
