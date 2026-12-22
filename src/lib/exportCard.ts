import type { AnalysisOutput, FoundationMatch, MakeupPalette } from './contracts';
import { MONK_SCALE } from './color';
import { getPaletteForProfile } from './palettes';

export interface ExportCardOptions {
  matches?: FoundationMatch[];
  palette?: MakeupPalette;
  testedAt?: Date;
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let truncated = text;
  while (truncated.length > 1 && ctx.measureText(`${truncated}…`).width > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return `${truncated}…`;
}

/**
 * Generates a high-resolution 1080x1920 Result Passport Card completely client-side in RAM.
 * Includes Monk 1–10 scale bar, undertone, Top 3 foundation matches, Lip & Blush palettes,
 * and test date — with zero face photo (Privacy-First).
 */
export async function exportBeautyPassportToPng(
  analysis: AnalysisOutput,
  topMatch: FoundationMatch | null,
  lang: 'th' | 'en' = 'th',
  options?: ExportCardOptions
): Promise<string> {
  if (typeof document === 'undefined' || typeof window === 'undefined') {
    return '';
  }

  // Wait for Google fonts to load so canvas doesn't render system fallback
  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Graceful fallback if font API not supported
  }

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const monkItem = MONK_SCALE.find((m) => m.level === analysis.monkLevel) ?? MONK_SCALE[3];
  const mstCode = String(analysis.monkLevel).padStart(2, '0');
  const isWarm = analysis.undertone === 'warm';
  const isCool = analysis.undertone === 'cool';
  const palette = options?.palette ?? getPaletteForProfile(analysis.undertone, analysis.monkLevel);
  const testedDate = options?.testedAt ?? new Date();
  const formattedDate = testedDate.toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const topThree: FoundationMatch[] =
    options?.matches && options.matches.length > 0
      ? options.matches.slice(0, 3)
      : topMatch
        ? [topMatch]
        : [];

  // 1. Studio Obsidian Background
  const bgGrad = ctx.createLinearGradient(0, 0, 1080, 1920);
  bgGrad.addColorStop(0, '#0C0C0E');
  bgGrad.addColorStop(0.5, '#141418');
  bgGrad.addColorStop(1, '#0C0C0E');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 1080, 1920);

  // 2. Metallic Outer Border
  const borderGrad = ctx.createLinearGradient(0, 0, 1080, 1920);
  if (isWarm) {
    borderGrad.addColorStop(0, '#DFC285');
    borderGrad.addColorStop(0.5, '#C5A059');
    borderGrad.addColorStop(1, '#9E7A35');
  } else if (isCool) {
    borderGrad.addColorStop(0, '#FFFFFF');
    borderGrad.addColorStop(0.5, '#D1D5DB');
    borderGrad.addColorStop(1, '#9CA3AF');
  } else {
    borderGrad.addColorStop(0, '#E5E7EB');
    borderGrad.addColorStop(0.5, '#C5A059');
    borderGrad.addColorStop(1, '#9CA3AF');
  }

  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 3;
  ctx.strokeRect(56, 56, 968, 1808);

  // 3. Header Branding & Test Date
  ctx.fillStyle = borderGrad;
  ctx.font = '600 36px "Cormorant Garamond", serif';
  ctx.textAlign = 'center';
  ctx.fillText('TONEMATCH ATELIER', 540, 130);

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '500 18px "Geist Mono", monospace';
  ctx.fillText(
    `${lang === 'th' ? 'วันที่ทดสอบ' : 'TESTED'}: ${formattedDate}  /  PRIVACY-FIRST RESULT CARD`,
    540,
    168
  );

  // 4. Monk Skin Tone Orb
  ctx.save();
  ctx.beginPath();
  ctx.arc(540, 325, 118, 0, Math.PI * 2);
  ctx.fillStyle = monkItem.hex;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = borderGrad;
  ctx.stroke();
  ctx.restore();

  // MST Label
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 46px "Cormorant Garamond", serif';
  ctx.fillText(`MST ${mstCode}`, 540, 498);

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Monk Skin Tone Scale Level ${analysis.monkLevel} / 10`, 540, 534);

  // 5. 10-Step Monk Skin Tone Scale Bar
  const barStartX = 140;
  const swatchGap = 12;
  const swatchW = (800 - swatchGap * 9) / 10;
  const barY = 565;
  MONK_SCALE.forEach((item, idx) => {
    const x = barStartX + idx * (swatchW + swatchGap);
    const isActive = item.level === analysis.monkLevel;
    ctx.fillStyle = item.hex;
    ctx.fillRect(x, barY, swatchW, isActive ? 42 : 30);
    if (isActive) {
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.strokeRect(x - 2, barY - 2, swatchW + 4, 46);
    }
    ctx.fillStyle = isActive ? '#FFFFFF' : '#71717A';
    ctx.font = isActive ? '700 16px "Geist Mono", monospace' : '400 15px "Geist Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(String(item.level), x + swatchW / 2, barY + 66);
  });

  // 6. Undertone & Telemetry Plate
  ctx.fillStyle = '#18181B';
  ctx.fillRect(140, 665, 800, 125);
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(140, 665, 800, 125);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 32px "Cormorant Garamond", serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    lang === 'th'
      ? `อันเดอร์โทน: ${analysis.undertone.toUpperCase()}`
      : `UNDERTONE: ${analysis.undertone.toUpperCase()}`,
    540,
    716
  );

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '500 18px "Geist Mono", monospace';
  const itaStr = analysis.itaAngle
    ? `${analysis.itaAngle > 0 ? '+' : ''}${analysis.itaAngle.toFixed(1)}°`
    : 'N/A';
  ctx.fillText(
    `ITA: ${itaStr}  |  CONFIDENCE: ${analysis.confidence.toUpperCase()}  |  L*${analysis.skinLab.L.toFixed(1)} a*${analysis.skinLab.a.toFixed(1)} b*${analysis.skinLab.b.toFixed(1)}`,
    540,
    758
  );

  // 7. Top 3 Matched Foundations Section
  ctx.fillStyle = '#141418';
  ctx.fillRect(140, 825, 800, 460);
  ctx.strokeStyle = 'rgba(255,255,255,0.14)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(140, 825, 800, 460);

  ctx.fillStyle = borderGrad;
  ctx.font = '600 20px "Geist Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    lang === 'th'
      ? 'TOP 3 FOUNDATION MATCHES (รองพื้นแนะนำ)'
      : 'TOP 3 FOUNDATION MATCHES (CIEDE2000)',
    176,
    872
  );

  topThree.forEach((match, idx) => {
    const rowY = 935 + idx * 120;

    // Swatch Circle
    ctx.beginPath();
    ctx.arc(216, rowY + 14, 34, 0, Math.PI * 2);
    ctx.fillStyle = match.shade.hex;
    ctx.fill();
    ctx.strokeStyle = idx === 0 ? '#DFC285' : '#FFFFFF';
    ctx.lineWidth = idx === 0 ? 3 : 1.5;
    ctx.stroke();

    // Rank & Brand / Shade
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 26px "Cormorant Garamond", serif';
    const title = truncateText(
      ctx,
      `#${idx + 1}  ${match.shade.brand} — ${match.shade.name}`,
      560
    );
    ctx.fillText(title, 274, rowY + 4);

    // Product name
    ctx.fillStyle = '#A1A1AA';
    ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(truncateText(ctx, match.shade.product, 560), 274, rowY + 34);

    // Match % & DeltaE
    ctx.fillStyle = '#10B981';
    ctx.font = '600 17px "Geist Mono", monospace';
    ctx.fillText(
      `Match ${match.matchPercent}%  (ΔE₀₀: ${match.deltaE.toFixed(2)})`,
      274,
      rowY + 62
    );
  });

  // 8. Curated Lip & Blush Palette Section
  ctx.fillStyle = '#18181B';
  ctx.fillRect(140, 1320, 800, 360);
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(140, 1320, 800, 360);

  ctx.fillStyle = borderGrad;
  ctx.font = '600 20px "Geist Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(
    lang === 'th'
      ? 'RECOMMENDED LIP & BLUSH PALETTE (โทนสีแนะนำ)'
      : 'RECOMMENDED LIP & BLUSH PALETTE',
    176,
    1368
  );

  // Lip row
  ctx.fillStyle = '#D4D4D8';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(lang === 'th' ? 'ลิปสติก (Lipstick)' : 'Lipstick', 176, 1412);

  palette.lip.recommended.slice(0, 4).forEach((swatch, idx) => {
    const cx = 235 + idx * 195;
    const cy = 1462;
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fillStyle = swatch.hex;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#E4E4E7';
    ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(truncateText(ctx, swatch.nameEn, 175), cx, cy + 52);
  });

  // Blush row
  ctx.textAlign = 'left';
  ctx.fillStyle = '#D4D4D8';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(lang === 'th' ? 'บลัชออน (Blush)' : 'Blush', 176, 1558);

  palette.blush.recommended.slice(0, 4).forEach((swatch, idx) => {
    const cx = 235 + idx * 195;
    const cy = 1608;
    ctx.beginPath();
    ctx.arc(cx, cy, 28, 0, Math.PI * 2);
    ctx.fillStyle = swatch.hex;
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#E4E4E7';
    ctx.font = '400 15px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(truncateText(ctx, swatch.nameEn, 175), cx, cy + 52);
  });

  // 9. Footer Privacy Guarantee
  ctx.textAlign = 'center';
  ctx.fillStyle = '#71717A';
  ctx.font = '500 17px "Geist Mono", monospace';
  ctx.fillText('100% CLIENT-SIDE  /  NO FACE PHOTO STORED  /  ZERO SERVER UPLOAD', 540, 1760);
  ctx.fillText('DR. ELLIS MONK (CC BY 4.0)  /  THE PUDDING FOUNDATION DB', 540, 1794);

  const dataUrl = canvas.toDataURL('image/png');
  canvas.width = 0;
  canvas.height = 0;
  return dataUrl;
}

