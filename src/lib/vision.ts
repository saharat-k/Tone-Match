import {
  SegmentationClass,
  type Lab,
  type Point2D,
  type QualityIssue,
  type RGB,
  type RoiName,
  type RoiSample,
  type SkinFeatureVector,
  type VisionAnalysisResult,
  type WhiteBalanceStrategy,
} from './contracts';
import { calcItaAngle, deltaE2000, neutralHueBaseline, rgbToLab } from './color';

export type { Point2D, QualityIssue, RGB, RoiName, RoiSample, VisionAnalysisResult };

function rgbLuminance(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function rgbSaturation(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  return max === 0 ? 0 : (max - min) / max;
}

export function computeClampedWhiteBalanceGains(
  pixels: Uint8ClampedArray,
  scleraPixels?: RGB[],
  segMask?: Uint8Array
): [number, number, number] {
  const p = 6;
  let sumRp = 0;
  let sumGp = 0;
  let sumBp = 0;
  let validCount = 0;

  const numPixels = Math.floor(pixels.length / 4);
  for (let i = 0; i < numPixels; i++) {
    if (segMask && i < segMask.length) {
      const cls = segMask[i];
      // Exclude Hair (1), Clothes (4), Accessories/Glasses (5)
      if (
        cls === SegmentationClass.Hair ||
        cls === SegmentationClass.Clothes ||
        cls === SegmentationClass.Accessories
      ) {
        continue;
      }
    }

    const r = pixels[i * 4];
    const g = pixels[i * 4 + 1];
    const b = pixels[i * 4 + 2];
    const lum = rgbLuminance(r, g, b);
    const sat = rgbSaturation(r, g, b);

    // Ignore pitch-black hair/shadows and vivid saturated clothing/walls
    if (lum < 38 || lum > 235 || sat > 0.35) continue;

    sumRp += Math.pow(r / 255, p);
    sumGp += Math.pow(g / 255, p);
    sumBp += Math.pow(b / 255, p);
    validCount++;
  }

  let rawGains: [number, number, number] = [1, 1, 1];
  if (validCount >= 10) {
    const estR = Math.pow(sumRp / validCount, 1 / p);
    const estG = Math.pow(sumGp / validCount, 1 / p);
    const estB = Math.pow(sumBp / validCount, 1 / p);
    const meanIllum = (estR + estG + estB) / 3;
    if (estR > 0.01 && estG > 0.01 && estB > 0.01) {
      rawGains = [meanIllum / estR, meanIllum / estG, meanIllum / estB];
    }
  }

  // Blend 30% with sclera reference when valid unsaturated sclera pixels exist
  if (scleraPixels && scleraPixels.length >= 6) {
    const validSclera = scleraPixels.filter((px) => {
      const lum = rgbLuminance(px.r, px.g, px.b);
      const sat = rgbSaturation(px.r, px.g, px.b);
      return lum >= 110 && lum <= 245 && sat <= 0.25;
    });
    if (validSclera.length >= 6) {
      const mR = validSclera.reduce((acc, px) => acc + px.r, 0) / validSclera.length;
      const mG = validSclera.reduce((acc, px) => acc + px.g, 0) / validSclera.length;
      const mB = validSclera.reduce((acc, px) => acc + px.b, 0) / validSclera.length;
      const mAll = (mR + mG + mB) / 3;
      const sGains: [number, number, number] = [mAll / mR, mAll / mG, mAll / mB];
      rawGains = [
        0.7 * rawGains[0] + 0.3 * sGains[0],
        0.7 * rawGains[1] + 0.3 * sGains[1],
        0.7 * rawGains[2] + 0.3 * sGains[2],
      ];
    }
  }

  const clampGain = (g: number) => Number(Math.max(0.88, Math.min(1.15, g)).toFixed(4));
  return [clampGain(rawGains[0]), clampGain(rawGains[1]), clampGain(rawGains[2])];
}

export class ScleraShadesOfGrayWB implements WhiteBalanceStrategy {
  readonly id = 'sclera-shades-of-gray-v1';
  computeGains(
    pixels: Uint8ClampedArray,
    scleraPixels?: RGB[],
    segMask?: Uint8Array
  ): [number, number, number] {
    return computeClampedWhiteBalanceGains(pixels, scleraPixels, segMask);
  }
}

function medianNumber(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function isLikelySkinChromaticity(r: number, g: number, b: number): boolean {
  const lum = rgbLuminance(r, g, b);
  if (lum < 15 || lum > 248) return false;
  // Broad skin tone chromaticity constraint covering Monk 1..10
  return r >= g * 0.92 && g >= b * 0.72 && r > b * 0.95;
}

export function filterAndAggregateRois(
  roiRgbLists: Record<RoiName, RGB[]>,
  gains: [number, number, number]
): { skinLab: Lab | null; rois: RoiSample[]; qualityIssues: QualityIssue[] } {
  const roiNames: RoiName[] = ['forehead', 'leftCheek', 'rightCheek', 'chin'];
  const rawRois: RoiSample[] = [];
  const qualityIssues: QualityIssue[] = [];

  for (const name of roiNames) {
    const list = roiRgbLists[name] ?? [];
    const balanced = list
      .map((px) => ({
        r: Math.min(255, Math.max(0, Math.round(px.r * gains[0]))),
        g: Math.min(255, Math.max(0, Math.round(px.g * gains[1]))),
        b: Math.min(255, Math.max(0, Math.round(px.b * gains[2]))),
      }))
      .filter((px) => isLikelySkinChromaticity(px.r, px.g, px.b));

    if (balanced.length < 8) {
      rawRois.push({
        name,
        lab: { L: 0, a: 0, b: 0 },
        pixelCount: balanced.length,
        rejected: true,
        deltaEFromMedian: 99,
      });
      continue;
    }

    // Trim 15th..85th luminance percentile to remove shadow and specular highlight
    const sortedByLum = [...balanced].sort(
      (a, b) => rgbLuminance(a.r, a.g, a.b) - rgbLuminance(b.r, b.g, b.b)
    );
    const startIdx = Math.floor(sortedByLum.length * 0.15);
    const endIdx = Math.max(startIdx + 1, Math.ceil(sortedByLum.length * 0.85));
    const trimmed = sortedByLum.slice(startIdx, endIdx);

    const labs = trimmed.map((px) => rgbToLab(px));
    const medLab: Lab = {
      L: medianNumber(labs.map((l) => l.L)),
      a: medianNumber(labs.map((l) => l.a)),
      b: medianNumber(labs.map((l) => l.b)),
    };

    rawRois.push({
      name,
      lab: medLab,
      pixelCount: trimmed.length,
      rejected: false,
      deltaEFromMedian: 0,
    });
  }

  const candidateRois = rawRois.filter((r) => !r.rejected);
  if (candidateRois.length < 2) {
    qualityIssues.push('insufficient_skin_pixels');
    return { skinLab: null, rois: rawRois, qualityIssues };
  }

  const groupMedian: Lab = {
    L: medianNumber(candidateRois.map((r) => r.lab.L)),
    a: medianNumber(candidateRois.map((r) => r.lab.a)),
    b: medianNumber(candidateRois.map((r) => r.lab.b)),
  };

  for (const roi of candidateRois) {
    const dE = deltaE2000(roi.lab, groupMedian);
    roi.deltaEFromMedian = Number(dE.toFixed(2));
    if (dE > 6.0) {
      roi.rejected = true;
    }
  }

  const accepted = rawRois.filter((r) => !r.rejected);
  if (accepted.length < 2) {
    qualityIssues.push('insufficient_skin_pixels');
    return { skinLab: null, rois: rawRois, qualityIssues };
  }

  const skinLab: Lab = {
    L: Number((accepted.reduce((acc, r) => acc + r.lab.L, 0) / accepted.length).toFixed(2)),
    a: Number((accepted.reduce((acc, r) => acc + r.lab.a, 0) / accepted.length).toFixed(2)),
    b: Number((accepted.reduce((acc, r) => acc + r.lab.b, 0) / accepted.length).toFixed(2)),
  };

  if (skinLab.L < 18) qualityIssues.push('too_dark');
  if (skinLab.L > 93) qualityIssues.push('too_bright');
  if (gains.some((g) => g <= 0.885 || g >= 1.145)) {
    qualityIssues.push('strong_color_cast');
  }

  return { skinLab, rois: rawRois, qualityIssues };
}

export function buildSkinFeatureVector(
  skinLab: Lab,
  rois: RoiSample[],
  gains: [number, number, number],
  scleraValid: boolean,
  ambientLumMean: number,
  knnScore?: number
): SkinFeatureVector {
  const itaAngleDeg = Number(calcItaAngle(skinLab).toFixed(2));
  const hueAngleDeg = Number((Math.atan2(skinLab.b, skinLab.a) * (180 / Math.PI)).toFixed(2));
  const chromaCab = Number(Math.hypot(skinLab.a, skinLab.b).toFixed(2));
  const neutralBaselineDeltaH = Number((hueAngleDeg - neutralHueBaseline(skinLab.L)).toFixed(2));

  const validRois = rois.filter((r) => !r.rejected);
  const roiDispersionDeltaE =
    validRois.length > 0
      ? Number(
          (validRois.reduce((acc, r) => acc + r.deltaEFromMedian, 0) / validRois.length).toFixed(2)
        )
      : 0;

  return {
    schemaVersion: '1.0',
    aggregatedLab: skinLab,
    itaAngleDeg,
    hueAngleDeg,
    chromaCab,
    neutralBaselineDeltaH,
    knnUndertoneScore: knnScore,
    roiDispersionDeltaE,
    validRoiCount: validRois.length,
    whiteBalanceGains: gains,
    scleraReferenceValid: scleraValid,
    ambientLuminanceMean: Number(ambientLumMean.toFixed(1)),
    rois,
  };
}

function samplePatch(
  imageData: { data: Uint8ClampedArray; width: number; height: number },
  center: Point2D,
  radiusPx: number,
  segMask?: Uint8Array,
  requireFaceSkinClass = true
): RGB[] {
  const cx = Math.round(center.x * imageData.width);
  const cy = Math.round(center.y * imageData.height);
  const out: RGB[] = [];

  for (let dy = -radiusPx; dy <= radiusPx; dy++) {
    for (let dx = -radiusPx; dx <= radiusPx; dx++) {
      const x = cx + dx;
      const y = cy + dy;
      if (x < 0 || x >= imageData.width || y < 0 || y >= imageData.height) continue;
      const idx = y * imageData.width + x;
      if (segMask && idx < segMask.length && requireFaceSkinClass) {
        const cls = segMask[idx];
        if (
          cls === SegmentationClass.Hair ||
          cls === SegmentationClass.Clothes ||
          cls === SegmentationClass.Accessories ||
          cls === SegmentationClass.Background
        ) {
          continue;
        }
      }
      const pIdx = idx * 4;
      out.push({
        r: imageData.data[pIdx],
        g: imageData.data[pIdx + 1],
        b: imageData.data[pIdx + 2],
      });
    }
  }
  return out;
}

export function analyzeFacePixels(
  imageData: { data: Uint8ClampedArray; width: number; height: number },
  landmarks: Point2D[],
  segMask?: Uint8Array,
  wbStrategy: WhiteBalanceStrategy = new ScleraShadesOfGrayWB()
): VisionAnalysisResult {
  if (landmarks.length < 430) {
    return {
      ok: false,
      skinLab: null,
      rois: [],
      gains: [1, 1, 1],
      qualityIssues: ['insufficient_skin_pixels'],
      featureVector: null,
    };
  }

  const radius = Math.max(4, Math.round(Math.min(imageData.width, imageData.height) * 0.025));

  // MediaPipe FaceMesh indices: 151 (forehead), 205 (left lower cheek), 425 (right lower cheek), 199 (chin)
  const roiRgbLists: Record<RoiName, RGB[]> = {
    forehead: samplePatch(imageData, landmarks[151], radius, segMask, true),
    leftCheek: samplePatch(imageData, landmarks[205], radius, segMask, true),
    rightCheek: samplePatch(imageData, landmarks[425], radius, segMask, true),
    chin: samplePatch(imageData, landmarks[199], radius, segMask, true),
  };

  // Sample eye corners (33, 133, 362, 263) for sclera white balance reference
  const scleraIndices = [33, 133, 362, 263];
  const scleraPixels: RGB[] = [];
  for (const idx of scleraIndices) {
    scleraPixels.push(...samplePatch(imageData, landmarks[idx], 2, undefined, false));
  }

  const gains = wbStrategy.computeGains(imageData.data, scleraPixels, segMask);
  const { skinLab, rois, qualityIssues } = filterAndAggregateRois(roiRgbLists, gains);

  let lumSum = 0;
  const totalPx = Math.floor(imageData.data.length / 4) || 1;
  for (let i = 0; i < totalPx; i++) {
    lumSum += rgbLuminance(
      imageData.data[i * 4],
      imageData.data[i * 4 + 1],
      imageData.data[i * 4 + 2]
    );
  }
  const ambientLumMean = lumSum / totalPx;

  const featureVector = skinLab
    ? buildSkinFeatureVector(skinLab, rois, gains, scleraPixels.length >= 6, ambientLumMean)
    : null;

  return {
    ok: skinLab !== null,
    skinLab,
    rois,
    gains,
    qualityIssues,
    featureVector,
  };
}
