import { describe, expect, it } from 'vitest';
import { buildSkinFeatureVector } from './vision';
import { ColorScienceOnlyAnalyzer, HybridZeroTrainingAnalyzer, computeAnalysis } from './scoring';
import { getPaletteForProfile } from './palettes';

describe('HybridZeroTrainingAnalyzer, 60/40 Fusion, Conflict Confidence & Override Modes', () => {
  it('uses 0.6*S_img + 0.4*S_quiz without forcing Neutral when strong image (+0.85) meets mild quiz (-0.25)', () => {
    const warmSkin = { L: 72, a: 7, b: 25 };
    const fv = buildSkinFeatureVector(warmSkin, [], [1, 1, 1], true, 140, 0.8);
    const res = computeAnalysis({
      features: fv,
      quizAnswers: [-1, 0, 0, 0], // S_quiz = -0.25
    });
    expect(res.undertone).toBe('warm');
    expect(res.sTotal).toBeGreaterThan(0.2);
  });

  it('downgrades confidence to low and sets hasConflict=true when |S_img - S_quiz| > 0.8', () => {
    const warmSkin = { L: 72, a: 6, b: 26 };
    const fv = buildSkinFeatureVector(warmSkin, [], [1, 1, 1], true, 140, 0.85);
    const res = computeAnalysis({
      features: fv,
      quizAnswers: [-1, -1, -1, -1], // S_quiz = -1.0
    });
    expect(res.hasConflict).toBe(true);
    expect(res.confidence).toBe('low');
  });

  it('supports both manual override modes on /result: lightness_only vs replace_all', () => {
    const capturedLab = { L: 50, a: 8, b: 22 };
    const fv = buildSkinFeatureVector(capturedLab, [], [1, 1, 1], true, 120, 0.5);

    const lightnessAdjusted = computeAnalysis({
      features: fv,
      quizAnswers: [1, 1, 0, 1],
      manualMonkLevel: 3,
      overrideMode: 'lightness_only',
    });
    expect(lightnessAdjusted.monkLevel).toBe(3);
    expect(lightnessAdjusted.sImg).not.toBeNull();
    expect(lightnessAdjusted.skinLab.a).toBeCloseTo(capturedLab.a, 2);

    const replacedAll = computeAnalysis({
      features: fv,
      quizAnswers: [-1, -1, -1, -1],
      manualMonkLevel: 3,
      overrideMode: 'replace_all',
    });
    expect(replacedAll.sImg).toBeNull();
    expect(replacedAll.sTotal).toBe(-1);
    expect(replacedAll.undertone).toBe('cool');
    expect(replacedAll.confidence).toBe('medium');
  });

  it('implements async SkinAnalyzer for both HybridZeroTrainingAnalyzer and ColorScienceOnlyAnalyzer', async () => {
    const warmSkin = { L: 72, a: 7, b: 24 };
    const fv = buildSkinFeatureVector(warmSkin, [], [1, 1, 1], true, 140, 0.7);

    const hybrid = new HybridZeroTrainingAnalyzer([]);
    const outHybrid = await hybrid.analyze({ features: fv, quizAnswers: [1, 1, 0, 1] });
    expect(outHybrid.modelId).toBe('hybrid-zero-training-knn-v1');
    expect(outHybrid.undertone).toBe('warm');

    const pureColor = new ColorScienceOnlyAnalyzer();
    const outPure = await pureColor.analyze({ features: fv, quizAnswers: [1, 1, 0, 1] });
    expect(outPure.modelId).toBe('color-science-v1');
  });

  it('recomputes k-NN undertone score at the new Monk L* when overrideMode is lightness_only', async () => {
    // Captured image had stale warm knnUndertoneScore (+0.9) at L*=50,
    // but at L*=88 (Monk 2) all reference shades in catalog are cool
    const staleFv = buildSkinFeatureVector({ L: 50, a: 12, b: 14 }, [], [1, 1, 1], true, 120, 0.9);
    const coolLightShades = [
      {
        id: 'c1',
        brand: 'MAC',
        product: 'Fix',
        name: 'NW15',
        specific: 'NW15',
        hex: '#f3e7db',
        lab: { L: 92.5, a: 4.5, b: 9.0 },
        undertone: 'cool' as const,
        monkLevel: 2 as const,
        availableInTH: true,
        url: '',
      },
    ];
    const hybrid = new HybridZeroTrainingAnalyzer(coolLightShades);
    const out = await hybrid.analyze({
      features: staleFv,
      quizAnswers: [-1, -1, -1, -1],
      manualMonkLevel: 2,
      overrideMode: 'lightness_only',
    });
    expect(out.sImg).toBeLessThan(-0.5);
    expect(out.undertone).toBe('cool');
  });

  it('returns distinct recommended and avoid swatches for all 9 (3 undertone x 3 depth) buckets', () => {
    for (const ut of ['warm', 'cool', 'neutral'] as const) {
      for (const level of [2, 5, 9] as const) {
        const p = getPaletteForProfile(ut, level);
        expect(p.lip.recommended.length).toBeGreaterThanOrEqual(4);
        expect(p.lip.avoid.length).toBeGreaterThanOrEqual(2);
        expect(p.blush.recommended.length).toBeGreaterThanOrEqual(4);
        expect(p.eyeshadow.recommended.length).toBeGreaterThanOrEqual(4);
      }
    }
  });
});
