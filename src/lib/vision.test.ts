import { describe, expect, it } from 'vitest';
import { SegmentationClass, type RGB } from './contracts';
import {
  analyzeFacePixels,
  buildSkinFeatureVector,
  computeClampedWhiteBalanceGains,
  filterAndAggregateRois,
} from './vision';

describe('Vision Pipeline: Multiclass Masking, WB Clamping & ROI Outlier Rejection', () => {
  it('clamps white balance channel gains to [0.88, 1.15] even when frame has vivid red shirt and black hair (Review Focus #5)', () => {
    const buf = new Uint8ClampedArray(250 * 4);
    for (let i = 0; i < 100; i++) buf.set([255, 0, 0, 255], i * 4);
    for (let i = 100; i < 200; i++) buf.set([5, 5, 5, 255], i * 4);
    for (let i = 200; i < 250; i++) buf.set([200, 192, 184, 255], i * 4);

    const gains = computeClampedWhiteBalanceGains(buf);
    for (const g of gains) {
      expect(g).toBeGreaterThanOrEqual(0.88);
      expect(g).toBeLessThanOrEqual(1.15);
    }
  });

  it('rejects forehead ROI when covered by dark bangs (ΔE2000 > 6.0 from cheeks/chin) and keeps consensus skin color (Review Focus #4)', () => {
    const skinPixel: RGB = { r: 215, g: 189, b: 150 }; // Monk 5
    const bangsPixel: RGB = { r: 65, g: 50, b: 42 };
    const makePatch = (rgb: RGB, n = 40) => Array.from({ length: n }, () => ({ ...rgb }));

    const res = filterAndAggregateRois(
      {
        forehead: makePatch(bangsPixel),
        leftCheek: makePatch(skinPixel),
        rightCheek: makePatch(skinPixel),
        chin: makePatch(skinPixel),
      },
      [1, 1, 1]
    );

    const forehead = res.rois.find((r) => r.name === 'forehead')!;
    expect(forehead.rejected).toBe(true);
    expect(res.skinLab).not.toBeNull();
    expect(res.skinLab!.L).toBeCloseTo(77.9, 0);
  });

  it('flags insufficient_skin_pixels when fewer than 2 coherent ROIs remain', () => {
    const res = filterAndAggregateRois(
      { forehead: [], leftCheek: [], rightCheek: [], chin: [] },
      [1, 1, 1]
    );
    expect(res.skinLab).toBeNull();
    expect(res.qualityIssues).toContain('insufficient_skin_pixels');
  });

  it('constructs a complete SkinFeatureVector (schemaVersion 1.0) with segmentation class awareness', () => {
    const skinPixel: RGB = { r: 215, g: 189, b: 150 };
    const makePatch = (rgb: RGB, n = 30) => Array.from({ length: n }, () => ({ ...rgb }));
    const agg = filterAndAggregateRois(
      {
        forehead: makePatch(skinPixel),
        leftCheek: makePatch(skinPixel),
        rightCheek: makePatch(skinPixel),
        chin: makePatch(skinPixel),
      },
      [1, 1, 1]
    );
    expect(agg.skinLab).not.toBeNull();
    const fv = buildSkinFeatureVector(agg.skinLab!, agg.rois, [1.02, 1.0, 0.96], true, 145, 0.42);
    expect(fv.schemaVersion).toBe('1.0');
    expect(fv.validRoiCount).toBe(4);
    expect(fv.knnUndertoneScore).toBeCloseTo(0.42, 2);
    expect(SegmentationClass.FaceSkin).toBe(3);
  });

  it('filters out Hair (1) and Accessories/Glasses (5) pixels via segMask in analyzeFacePixels', () => {
    const width = 100;
    const height = 100;
    const data = new Uint8ClampedArray(width * height * 4);
    const segMask = new Uint8Array(width * height);

    // Fill background with neutral gray (180, 180, 180) and Background class (0)
    for (let i = 0; i < width * height; i++) {
      data.set([180, 180, 180, 255], i * 4);
      segMask[i] = SegmentationClass.Background;
    }

    // Create 478 synthetic landmarks inside central face region (x: 0.25..0.75, y: 0.15..0.90)
    const landmarks = Array.from({ length: 478 }, () => ({ x: 0.5, y: 0.5 }));
    landmarks[10] = { x: 0.25, y: 0.15 };
    landmarks[152] = { x: 0.75, y: 0.9 };
    landmarks[151] = { x: 0.5, y: 0.2 }; // forehead
    landmarks[205] = { x: 0.3, y: 0.6 }; // leftCheek
    landmarks[425] = { x: 0.7, y: 0.6 }; // rightCheek
    landmarks[199] = { x: 0.5, y: 0.85 }; // chin

    // Paint FaceSkin (3) inside the face bounding box (x: 25..75, y: 15..90) with Monk 5 (215, 189, 150)
    for (let y = 15; y <= 90; y++) {
      for (let x = 25; x <= 75; x++) {
        const idx = y * width + x;
        data.set([215, 189, 150, 255], idx * 4);
        segMask[idx] = SegmentationClass.FaceSkin;
      }
    }

    // Corrupt top half of forehead patch (y=16..19) with warm orange hair dye and mark as Hair (1) in segMask
    for (let y = 16; y <= 19; y++) {
      for (let x = 46; x <= 54; x++) {
        const idx = y * width + x;
        data.set([240, 120, 40, 255], idx * 4);
        segMask[idx] = SegmentationClass.Hair;
      }
    }

    const res = analyzeFacePixels({ data, width, height }, landmarks, segMask);
    expect(res.ok).toBe(true);
    const forehead = res.rois.find((r) => r.name === 'forehead')!;
    const leftCheek = res.rois.find((r) => r.name === 'leftCheek')!;
    expect(forehead.rejected).toBe(false);
    expect(forehead.deltaEFromMedian).toBeLessThan(0.1);
    expect(forehead.lab.L).toBeCloseTo(leftCheek.lab.L, 2);
    expect(res.skinLab!.L).toBeCloseTo(76.91, 1);
  });
});
