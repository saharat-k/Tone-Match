import type { Lab, MonkLevel, RGB, Undertone } from './contracts';

export type { Lab, MonkLevel, RGB, Undertone };

export function hexToRgb(hex: string): RGB | null {
  const cleaned = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  const num = parseInt(cleaned, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function srgbChannelToLinear(c255: number): number {
  const c = c255 / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function rgbToLab(rgb: RGB): Lab {
  const r = srgbChannelToLinear(rgb.r);
  const g = srgbChannelToLinear(rgb.g);
  const b = srgbChannelToLinear(rgb.b);

  // sRGB D65 to CIE XYZ (D65)
  const x = (r * 0.4124564 + g * 0.3575761 + b * 0.1804375) / 0.95047;
  const y = (r * 0.2126729 + g * 0.7151522 + b * 0.072175) / 1.0;
  const z = (r * 0.0193339 + g * 0.119192 + b * 0.9503041) / 1.08883;

  const eps = 216 / 24389;
  const kappa = 24389 / 27;
  const f = (t: number) => (t > eps ? Math.cbrt(t) : (kappa * t + 16) / 116);

  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

export function hexToLab(hex: string): Lab | null {
  const rgb = hexToRgb(hex);
  return rgb ? rgbToLab(rgb) : null;
}

// Sharma, Wu, Dalal (2005) CIEDE2000 reference implementation
export function deltaE2000(lab1: Lab, lab2: Lab): number {
  const L1 = lab1.L,
    a1 = lab1.a,
    b1 = lab1.b;
  const L2 = lab2.L,
    a2 = lab2.a,
    b2 = lab2.b;

  const C1 = Math.hypot(a1, b1);
  const C2 = Math.hypot(a2, b2);
  const Cbar = (C1 + C2) / 2;
  const Cbar7 = Math.pow(Cbar, 7);
  const G = 0.5 * (1 - Math.sqrt(Cbar7 / (Cbar7 + 6103515625))); // 25^7 = 6103515625

  const a1p = (1 + G) * a1;
  const a2p = (1 + G) * a2;
  const C1p = Math.hypot(a1p, b1);
  const C2p = Math.hypot(a2p, b2);

  const radToDeg = 180 / Math.PI;
  const degToRad = Math.PI / 180;

  const hAngle = (ap: number, b: number): number => {
    if (ap === 0 && b === 0) return 0;
    const deg = Math.atan2(b, ap) * radToDeg;
    return deg >= 0 ? deg : deg + 360;
  };

  const h1p = hAngle(a1p, b1);
  const h2p = hAngle(a2p, b2);

  const dLp = L2 - L1;
  const dCp = C2p - C1p;

  let dhp = 0;
  if (C1p * C2p !== 0) {
    const diff = h2p - h1p;
    if (Math.abs(diff) <= 180) dhp = diff;
    else if (diff > 180) dhp = diff - 360;
    else dhp = diff + 360;
  }

  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin((dhp / 2) * degToRad);

  const Lbarp = (L1 + L2) / 2;
  const Cbarp = (C1p + C2p) / 2;

  let hbarp = h1p + h2p;
  if (C1p * C2p !== 0) {
    if (Math.abs(h1p - h2p) <= 180) hbarp = (h1p + h2p) / 2;
    else if (h1p + h2p < 360) hbarp = (h1p + h2p + 360) / 2;
    else hbarp = (h1p + h2p - 360) / 2;
  }

  const T =
    1 -
    0.17 * Math.cos((hbarp - 30) * degToRad) +
    0.24 * Math.cos(2 * hbarp * degToRad) +
    0.32 * Math.cos((3 * hbarp + 6) * degToRad) -
    0.2 * Math.cos((4 * hbarp - 63) * degToRad);

  const dTheta = 30 * Math.exp(-Math.pow((hbarp - 275) / 25, 2));
  const Cbarp7 = Math.pow(Cbarp, 7);
  const RC = 2 * Math.sqrt(Cbarp7 / (Cbarp7 + 6103515625));

  const Lm50Sq = Math.pow(Lbarp - 50, 2);
  const SL = 1 + (0.015 * Lm50Sq) / Math.sqrt(20 + Lm50Sq);
  const SC = 1 + 0.045 * Cbarp;
  const SH = 1 + 0.015 * Cbarp * T;
  const RT = -Math.sin(2 * dTheta * degToRad) * RC;

  const termL = dLp / SL;
  const termC = dCp / SC;
  const termH = dHp / SH;

  return Math.sqrt(termL * termL + termC * termC + termH * termH + RT * termC * termH);
}

// Chardon et al. (1991) Individual Typology Angle using safe atan2
export function calcItaAngle(lab: Lab): number {
  return Math.atan2(lab.L - 50, lab.b) * (180 / Math.PI);
}

export function deltaEToMatchPercent(dE: number): number {
  const clamped = Math.max(0, dE);
  return Math.round(100 * Math.exp(-Math.pow(clamped / 8.0, 2)));
}

const RAW_MONK_HEXES: ReadonlyArray<{ level: MonkLevel; hex: string }> = [
  { level: 1, hex: '#f6ede4' },
  { level: 2, hex: '#f3e7db' },
  { level: 3, hex: '#f7ead0' },
  { level: 4, hex: '#eadaba' },
  { level: 5, hex: '#d7bd96' },
  { level: 6, hex: '#a07e56' },
  { level: 7, hex: '#825c43' },
  { level: 8, hex: '#604134' },
  { level: 9, hex: '#3a312a' },
  { level: 10, hex: '#292420' },
];

export const MONK_SCALE: ReadonlyArray<{ level: MonkLevel; hex: string; lab: Lab }> =
  RAW_MONK_HEXES.map((item) => ({
    level: item.level,
    hex: item.hex,
    lab: hexToLab(item.hex)!,
  }));

export function nearestMonkLevel(lab: Lab): { level: MonkLevel; deltaE: number } {
  let bestLevel: MonkLevel = 5;
  let bestDeltaE = Infinity;
  for (const swatch of MONK_SCALE) {
    const dE = deltaE2000(lab, swatch.lab);
    if (dE < bestDeltaE) {
      bestDeltaE = dE;
      bestLevel = swatch.level;
    }
  }
  return { level: bestLevel, deltaE: bestDeltaE };
}

export function neutralHueBaseline(L: number): number {
  const clampedL = Math.max(15, Math.min(90, L));
  return 52.0 + 0.25 * (clampedL - 35);
}

export function scoreImageUndertone(lab: Lab): number {
  const hueDeg = Math.atan2(lab.b, lab.a) * (180 / Math.PI);
  const deltaH = hueDeg - neutralHueBaseline(lab.L);
  return Math.tanh(deltaH / 8.0);
}
