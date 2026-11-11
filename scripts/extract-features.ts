import fs from 'node:fs';
import path from 'node:path';
import { MONK_SCALE, neutralHueBaseline, rgbToLab } from '../src/lib/color';
import type { RGB, RoiName } from '../src/lib/contracts';
import {
  buildSkinFeatureVector,
  computeClampedWhiteBalanceGains,
  filterAndAggregateRois,
} from '../src/lib/vision';

const OUT_CSV = path.resolve('data/extracted-features-sample.csv');

function clamp255(v: number): number {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function main() {
  const headers = [
    'sample_id',
    'monk_level',
    'L_mean',
    'a_mean',
    'b_mean',
    'ita_deg',
    'hue_deg',
    'chroma_cab',
    'delta_h_from_neutral',
    'roi_dispersion_dE',
    'valid_roi_count',
    'wb_gain_r',
    'wb_gain_g',
    'wb_gain_b',
    'sclera_valid',
    'ambient_lum_mean',
    'label_undertone',
  ];

  const lines: string[] = [headers.join(',')];

  for (const swatch of MONK_SCALE) {
    const baseHue = neutralHueBaseline(swatch.lab.L);
    for (const label of ['warm', 'cool', 'neutral'] as const) {
      const shift = label === 'warm' ? 8 : label === 'cool' ? -8 : 0;
      const chroma = Math.max(12, Math.hypot(swatch.lab.a, swatch.lab.b));
      const rad = ((baseHue + shift) * Math.PI) / 180;
      const sampleRgb: RGB = {
        r: clamp255(swatch.lab.L * 2.4 + 20),
        g: clamp255(swatch.lab.L * 2.1 + 10),
        b: clamp255(swatch.lab.L * 1.8),
      };
      const buf = new Uint8ClampedArray(100 * 4);
      for (let i = 0; i < 100; i++) {
        buf.set([190, 188, 185, 255], i * 4);
      }
      const gains = computeClampedWhiteBalanceGains(buf);
      const patch = Array.from({ length: 25 }, () => ({ ...sampleRgb }));
      const rois: Record<RoiName, RGB[]> = {
        forehead: patch,
        leftCheek: patch,
        rightCheek: patch,
        chin: patch,
      };
      const agg = filterAndAggregateRois(rois, gains);
      const lab = {
        L: swatch.lab.L,
        a: Number((chroma * Math.cos(rad)).toFixed(2)),
        b: Number((chroma * Math.sin(rad)).toFixed(2)),
      };
      const fv = buildSkinFeatureVector(
        agg.skinLab ? lab : rgbToLab(sampleRgb),
        agg.rois,
        gains,
        true,
        180
      );

      lines.push(
        [
          `mst${swatch.level}_${label}`,
          swatch.level,
          fv.aggregatedLab.L,
          fv.aggregatedLab.a,
          fv.aggregatedLab.b,
          fv.itaAngleDeg,
          fv.hueAngleDeg,
          fv.chromaCab,
          fv.neutralBaselineDeltaH,
          fv.roiDispersionDeltaE,
          fv.validRoiCount,
          fv.whiteBalanceGains[0],
          fv.whiteBalanceGains[1],
          fv.whiteBalanceGains[2],
          fv.scleraReferenceValid ? 1 : 0,
          fv.ambientLuminanceMean,
          label,
        ].join(',')
      );
    }
  }

  fs.mkdirSync(path.dirname(OUT_CSV), { recursive: true });
  fs.writeFileSync(OUT_CSV, lines.join('\n') + '\n', 'utf8');
  console.log(`Exported ${lines.length - 1} feature vectors to ${OUT_CSV}`);
}

main();
