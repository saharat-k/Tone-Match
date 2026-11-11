import { describe, expect, it } from 'vitest';
import { hexToLab } from './color';
import {
  StaticJsonMatcher,
  classifyShadeUndertone,
  computeKnnUndertoneScore,
  matchFoundations,
  parseCsvRows,
  type FoundationShade,
} from './shades';

describe('Foundation Shade Classification, Zero-Training k-NN & Two-Stage Matcher', () => {
  it('handles MAC NC (warm) and NW (cool) inverted codes correctly (Review Focus #2)', () => {
    const neutralLab = hexToLab('#d7bd96')!;
    expect(classifyShadeUndertone('MAC', 'Studio Fix Fluid', 'NC30', neutralLab)).toBe('warm');
    expect(classifyShadeUndertone('MAC', 'Studio Fix Fluid', 'NW25', neutralLab)).toBe('cool');
    expect(classifyShadeUndertone('M·A·C', 'Studio Fix', 'NC42', neutralLab)).toBe('warm');
  });

  it('uses explicit description keywords before falling back to CIELAB hue angle', () => {
    const lab = hexToLab('#d7bd96')!;
    expect(
      classifyShadeUndertone('Fenty Beauty', 'medium with warm golden undertone', '240', lab)
    ).toBe('warm');
    expect(
      classifyShadeUndertone('Estée Lauder', 'fair with cool rosy undertone', '1C1', lab)
    ).toBe('cool');
    expect(classifyShadeUndertone('NARS', 'medium with neutral balance', 'Punjab', lab)).toBe(
      'neutral'
    );
  });

  it('enforces the |ΔL*| <= 6.0 lightness gate so wrong-depth shades never win via undertone bonus', () => {
    const skinLab = hexToLab('#d7bd96')!; // L* ~ 77.9
    const candidates: FoundationShade[] = [
      {
        id: '1',
        brand: 'BrandA',
        product: 'Fit',
        name: 'ExactDepthCool',
        specific: '220',
        hex: '#d6bc99',
        lab: hexToLab('#d6bc99')!,
        undertone: 'cool',
        monkLevel: 5,
        availableInTH: true,
        url: '',
      },
      {
        id: '2',
        brand: 'BrandB',
        product: 'Fit',
        name: 'TooDarkWarm',
        specific: '350',
        hex: '#9e7b56',
        lab: hexToLab('#9e7b56')!,
        undertone: 'warm',
        monkLevel: 6,
        availableInTH: true,
        url: '',
      },
    ];
    const results = matchFoundations(skinLab, 'warm', candidates);
    expect(results.map((r) => r.shade.id)).toEqual(['1']);
  });

  it('computes Zero-Training distance-weighted k-NN undertone score and probabilities', () => {
    const skinLab = hexToLab('#d7bd96')!;
    const refShades: FoundationShade[] = [
      {
        id: 'w1',
        brand: 'Fenty',
        product: 'Pro',
        name: 'Warm1',
        specific: '240',
        hex: '#d8be94',
        lab: hexToLab('#d8be94')!,
        undertone: 'warm',
        monkLevel: 5,
        availableInTH: true,
        url: '',
      },
      {
        id: 'w2',
        brand: 'MAC',
        product: 'Fix',
        name: 'Warm2',
        specific: 'NC30',
        hex: '#d6bc92',
        lab: hexToLab('#d6bc92')!,
        undertone: 'warm',
        monkLevel: 5,
        availableInTH: true,
        url: '',
      },
      {
        id: 'c1',
        brand: 'NARS',
        product: 'Sheer',
        name: 'Cool1',
        specific: 'C1',
        hex: '#cfa89e',
        lab: hexToLab('#cfa89e')!,
        undertone: 'cool',
        monkLevel: 5,
        availableInTH: true,
        url: '',
      },
    ];
    const knn = computeKnnUndertoneScore(skinLab, refShades, 3);
    expect(knn.score).toBeGreaterThan(0.5);
    expect(knn.probabilities.warm).toBeGreaterThan(knn.probabilities.cool);
  });

  it('parses RFC-4180 CSV rows with quoted commas and fulfills StaticJsonMatcher async contract', async () => {
    const rows = parseCsvRows('brand,desc,hex\n"MAC, Inc.","warm, golden",#d7bd96\n');
    expect(rows).toHaveLength(1);
    expect(rows[0].brand).toBe('MAC, Inc.');
    expect(rows[0].desc).toBe('warm, golden');

    const matcher = new StaticJsonMatcher([
      {
        id: 'm1',
        brand: 'MAC',
        product: 'Studio Fix',
        name: 'NC30',
        specific: 'NC30',
        hex: '#d7bd96',
        lab: hexToLab('#d7bd96')!,
        undertone: 'warm',
        monkLevel: 5,
        availableInTH: true,
        url: '',
      },
    ]);
    const matches = await matcher.matchFoundations(hexToLab('#d7bd96')!, 'warm');
    expect(matches).toHaveLength(1);
    expect(matches[0].matchPercent).toBe(100);
  });
});
