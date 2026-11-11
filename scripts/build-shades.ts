import fs from 'node:fs';
import path from 'node:path';
import { hexToLab, nearestMonkLevel } from '../src/lib/color';
import {
  classifyShadeUndertone,
  isBrandAvailableInTH,
  parseCsvRows,
  type FoundationShade,
} from '../src/lib/shades';

const CSV_URL =
  'https://raw.githubusercontent.com/rfordatascience/tidytuesday/main/data/2021/2021-03-30/allShades.csv';
const RAW_CSV_PATH = path.resolve('data/raw/allShades.csv');
const OUT_JSON_PATH = path.resolve('public/data/shades.json');

async function ensureCsv(): Promise<string> {
  if (fs.existsSync(RAW_CSV_PATH)) {
    return fs.readFileSync(RAW_CSV_PATH, 'utf8');
  }
  console.log(`Downloading ${CSV_URL} ...`);
  const res = await fetch(CSV_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching allShades.csv`);
  const text = await res.text();
  fs.mkdirSync(path.dirname(RAW_CSV_PATH), { recursive: true });
  fs.writeFileSync(RAW_CSV_PATH, text, 'utf8');
  return text;
}

async function main() {
  const csvText = await ensureCsv();
  const rows = parseCsvRows(csvText);

  const seenKeys = new Set<string>();
  const shades: FoundationShade[] = [];
  let droppedInvalidHex = 0;
  let droppedDuplicate = 0;

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const brand = (r.brand || '').trim();
    const product = (r.product || '').trim();
    const name = (r.name || '').trim();
    const specific = (r.specific || name || '').trim();
    const description = (r.description || r.imgAlt || '').trim();
    const rawHex = (r.hex || '').trim();
    const hex = rawHex.startsWith('#') ? rawHex.toLowerCase() : `#${rawHex.toLowerCase()}`;

    const lab = hexToLab(hex);
    if (!brand || !product || !lab) {
      droppedInvalidHex++;
      continue;
    }

    const dedupeKey = `${brand.toLowerCase()}|${product.toLowerCase()}|${specific.toLowerCase()}|${hex}`;
    if (seenKeys.has(dedupeKey)) {
      droppedDuplicate++;
      continue;
    }
    seenKeys.add(dedupeKey);

    const undertone = classifyShadeUndertone(brand, description, specific, lab);
    const monkLevel = nearestMonkLevel(lab).level;
    const availableInTH = isBrandAvailableInTH(brand);

    shades.push({
      id: `shade-${shades.length + 1}`,
      brand,
      product,
      name,
      specific,
      hex,
      lab: {
        L: Number(lab.L.toFixed(2)),
        a: Number(lab.a.toFixed(2)),
        b: Number(lab.b.toFixed(2)),
      },
      undertone,
      monkLevel,
      availableInTH,
      url: r.url || '',
    });
  }

  fs.mkdirSync(path.dirname(OUT_JSON_PATH), { recursive: true });
  fs.writeFileSync(OUT_JSON_PATH, JSON.stringify(shades), 'utf8');

  console.log(`\n=== ToneMatch Foundation Dataset Audit (The Pudding allShades.csv) ===`);
  console.log(`Total CSV rows: ${rows.length}`);
  console.log(`Valid unique shades written to public/data/shades.json: ${shades.length}`);
  console.log(
    `Dropped (invalid hex/missing fields): ${droppedInvalidHex}, Duplicates: ${droppedDuplicate}\n`
  );

  console.log(`Monk Level | Total Shades | TH-Counter Shades | Warm / Cool / Neutral`);
  console.log(`-----------|--------------|-------------------|----------------------`);
  for (let level = 1; level <= 10; level++) {
    const inLevel = shades.filter((s) => s.monkLevel === level);
    const inTh = inLevel.filter((s) => s.availableInTH);
    const w = inLevel.filter((s) => s.undertone === 'warm').length;
    const c = inLevel.filter((s) => s.undertone === 'cool').length;
    const n = inLevel.filter((s) => s.undertone === 'neutral').length;
    console.log(
      `Monk ${String(level).padStart(2, ' ')}    | ${String(inLevel.length).padStart(12, ' ')} | ${String(inTh.length).padStart(17, ' ')} | ${w} / ${c} / ${n}`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
