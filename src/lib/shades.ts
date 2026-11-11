import type {
  FoundationMatch,
  FoundationShade,
  Lab,
  MonkLevel,
  ProductMatcher,
  Undertone,
} from './contracts';
import { deltaE2000, deltaEToMatchPercent, scoreImageUndertone } from './color';
import thBrandsList from '../data/th-brands.json';

export type { FoundationMatch, FoundationShade, MonkLevel };

const TH_BRAND_SET = new Set(thBrandsList.map((b) => b.toLowerCase().trim()));

export function isBrandAvailableInTH(brand: string): boolean {
  const norm = brand.toLowerCase().trim();
  if (TH_BRAND_SET.has(norm)) return true;
  for (const b of TH_BRAND_SET) {
    if (norm.includes(b)) return true;
  }
  return false;
}

export function classifyShadeUndertone(
  brand: string,
  description: string,
  specific: string,
  lab: Lab
): Undertone {
  const brandNorm = brand.toLowerCase().replace(/[^a-z]/g, '');
  const specUpper = specific.trim().toUpperCase();

  // MAC / M·A·C inverted shade code convention: NC = Golden/Warm, NW = Rosy/Cool
  if (brandNorm === 'mac') {
    if (/^NC\d/.test(specUpper) || /\bNC\d/.test(specUpper)) return 'warm';
    if (/^NW\d/.test(specUpper) || /\bNW\d/.test(specUpper)) return 'cool';
    if (/^N\d/.test(specUpper)) return 'neutral';
  }

  const text = `${description} ${specific}`.toLowerCase();
  const hasWarmWord = /\b(warm|golden|yellow|peach|honey|amber|olive)\b/.test(text);
  const hasCoolWord = /\b(cool|rosy|pink|red|berry|blue)\b/.test(text);
  const hasNeutralWord = /\b(neutral|balanced)\b/.test(text);

  if (hasWarmWord && !hasCoolWord && !hasNeutralWord) return 'warm';
  if (hasCoolWord && !hasWarmWord && !hasNeutralWord) return 'cool';
  if (hasNeutralWord && !hasWarmWord && !hasCoolWord) return 'neutral';

  // Fallback to actual CIELAB chromaticity hue angle relative to L* baseline
  const score = scoreImageUndertone(lab);
  if (score >= 0.18) return 'warm';
  if (score <= -0.18) return 'cool';
  return 'neutral';
}

export function computeKnnUndertoneScore(
  skinLab: Lab,
  shades: FoundationShade[],
  k = 15
): { score: number; probabilities: Record<Undertone, number> } {
  const depthFiltered = shades.filter((s) => Math.abs(s.lab.L - skinLab.L) <= 6.0);
  const pool = depthFiltered.length >= 3 ? depthFiltered : shades;

  const withDist = pool
    .map((s) => ({
      undertone: s.undertone,
      dE: deltaE2000(skinLab, s.lab),
    }))
    .sort((a, b) => a.dE - b.dE)
    .slice(0, Math.max(1, k));

  let wWarm = 0;
  let wCool = 0;
  let wNeutral = 0;

  for (const item of withDist) {
    const w = 1 / Math.pow(item.dE + 0.5, 2);
    if (item.undertone === 'warm') wWarm += w;
    else if (item.undertone === 'cool') wCool += w;
    else wNeutral += w;
  }

  const total = wWarm + wCool + wNeutral || 1;
  return {
    score: Math.max(-1, Math.min(1, (wWarm - wCool) / total)),
    probabilities: {
      warm: Number((wWarm / total).toFixed(3)),
      cool: Number((wCool / total).toFixed(3)),
      neutral: Number((wNeutral / total).toFixed(3)),
    },
  };
}

function undertonePenalty(userUndertone: Undertone, shadeUndertone: Undertone): number {
  if (userUndertone === shadeUndertone) return 0;
  if (userUndertone === 'neutral' || shadeUndertone === 'neutral') return 0.5;
  return 1.2;
}

export function matchFoundations(
  skinLab: Lab,
  userUndertone: Undertone,
  shades: FoundationShade[],
  options?: { thOnly?: boolean; limit?: number }
): FoundationMatch[] {
  const thOnly = options?.thOnly ?? false;
  const limit = options?.limit ?? 5;

  const brandFiltered = thOnly ? shades.filter((s) => s.availableInTH) : shades;
  // Stage 1: Primary lightness gate |ΔL*| <= 6.0 (with fallback to <= 12.0 only at extreme Monk 9-10 when < limit exist)
  const strictGated = brandFiltered.filter((s) => Math.abs(s.lab.L - skinLab.L) <= 6.0);
  const gated =
    strictGated.length >= Math.min(limit, brandFiltered.length) ||
    (strictGated.length > 0 && brandFiltered.length <= 2)
      ? strictGated
      : brandFiltered.filter((s) => Math.abs(s.lab.L - skinLab.L) <= 12.0);

  const scored: FoundationMatch[] = gated
    .map((shade) => {
      const deltaE = deltaE2000(skinLab, shade.lab);
      const deltaEEff = deltaE + undertonePenalty(userUndertone, shade.undertone);
      return {
        shade,
        deltaE: Number(deltaE.toFixed(2)),
        deltaEEff: Number(deltaEEff.toFixed(2)),
        matchPercent: deltaEToMatchPercent(deltaE),
      };
    })
    .sort((a, b) => a.deltaEEff - b.deltaEEff);

  // Deduplicate by brand first for Top N diversity, then backfill if needed
  const picked: FoundationMatch[] = [];
  const usedBrands = new Set<string>();
  const overflow: FoundationMatch[] = [];

  for (const item of scored) {
    const brandKey = item.shade.brand.toLowerCase();
    if (!usedBrands.has(brandKey) && picked.length < limit) {
      usedBrands.add(brandKey);
      picked.push(item);
    } else {
      overflow.push(item);
    }
  }

  for (const item of overflow) {
    if (picked.length >= limit) break;
    picked.push(item);
  }

  return picked;
}

export function parseCsvRows(csvText: string): Record<string, string>[] {
  const rows: string[][] = [];
  let current: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const ch = csvText[i];
    if (inQuotes) {
      if (ch === '"') {
        if (csvText[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      current.push(field);
      field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && csvText[i + 1] === '\n') i++;
      current.push(field);
      field = '';
      if (current.length > 1 || current[0] !== '') rows.push(current);
      current = [];
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || current.length > 0) {
    current.push(field);
    rows.push(current);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cols) => {
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = (cols[idx] ?? '').trim();
    });
    return obj;
  });
}

let cachedShadesPromise: Promise<FoundationShade[]> | null = null;

export class StaticJsonMatcher implements ProductMatcher {
  readonly id = 'static-json-v1';
  private preloaded: FoundationShade[] | null;

  constructor(preloaded?: FoundationShade[]) {
    this.preloaded = preloaded ?? null;
  }

  async loadShades(): Promise<FoundationShade[]> {
    if (this.preloaded) return this.preloaded;
    if (!cachedShadesPromise) {
      cachedShadesPromise = fetch('./data/shades.json').then((r) => {
        if (!r.ok) throw new Error(`Failed to load shades.json: ${r.status}`);
        return r.json() as Promise<FoundationShade[]>;
      });
    }
    return cachedShadesPromise;
  }

  async matchFoundations(
    skinLab: Lab,
    undertone: Undertone,
    options?: { thOnly?: boolean; limit?: number }
  ): Promise<FoundationMatch[]> {
    const shades = await this.loadShades();
    return matchFoundations(skinLab, undertone, shades, options);
  }
}
