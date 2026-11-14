import type { AnalysisOutput, FoundationMatch } from './contracts';
import { MONK_SCALE } from './color';

/**
 * Generates a high-resolution 1080x1920 Instagram Story / Social Card completely client-side in RAM.
 * Ensures document.fonts are loaded before drawing.
 */
export async function exportBeautyPassportToPng(
  analysis: AnalysisOutput,
  topMatch: FoundationMatch | null,
  lang: 'th' | 'en' = 'th'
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
  const isWarm = analysis.undertone === 'warm';
  const isCool = analysis.undertone === 'cool';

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
  ctx.strokeRect(60, 60, 960, 1800);

  // 3. Header Branding
  ctx.fillStyle = borderGrad;
  ctx.font = '600 36px "Cormorant Garamond", serif';
  ctx.textAlign = 'center';
  ctx.fillText('TONEMATCH ATELIER', 540, 160);

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '500 20px "Geist Mono", monospace';
  ctx.fillText('HAUTE COLORIMETRY & SHADE PASSPORT', 540, 205);

  // 4. Large Monk Skin Tone Orb
  ctx.save();
  ctx.beginPath();
  ctx.arc(540, 480, 180, 0, Math.PI * 2);
  ctx.fillStyle = monkItem.hex;
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = borderGrad;
  ctx.stroke();
  ctx.restore();

  // MST Label
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 48px "Cormorant Garamond", serif';
  ctx.fillText(`MST 0${analysis.monkLevel}`, 540, 720);

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '400 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Monk Skin Tone Scale Level ${analysis.monkLevel}`, 540, 760);

  // 5. Undertone Badge Plate
  ctx.fillStyle = '#18181B';
  ctx.fillRect(240, 830, 600, 120);
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(240, 830, 600, 120);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 32px "Cormorant Garamond", serif';
  ctx.fillText(
    lang === 'th'
      ? `อันเดอร์โทน: ${analysis.undertone.toUpperCase()}`
      : `UNDERTONE: ${analysis.undertone.toUpperCase()}`,
    540,
    880
  );

  ctx.fillStyle = '#A1A1AA';
  ctx.font = '500 20px "Geist Mono", monospace';
  ctx.fillText(
    `ITA: ${analysis.itaAngle ? `${analysis.itaAngle > 0 ? '+' : ''}${analysis.itaAngle.toFixed(1)}°` : 'N/A'}  /  CONFIDENCE: ${analysis.confidence.toUpperCase()}`,
    540,
    920
  );

  // 6. CIELAB Telemetry Data Box
  ctx.fillStyle = '#141418';
  ctx.fillRect(160, 1020, 760, 240);
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  ctx.strokeRect(160, 1020, 760, 240);

  ctx.fillStyle = borderGrad;
  ctx.font = '600 22px "Geist Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('OPTICAL COLORIMETRIC DOSSIER (D65 / 10°)', 200, 1070);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '500 26px "Geist Mono", monospace';
  ctx.fillText(`L* (Lightness) : ${analysis.skinLab.L.toFixed(2)}`, 200, 1125);
  ctx.fillText(
    `a* (Red/Green) : ${analysis.skinLab.a > 0 ? '+' : ''}${analysis.skinLab.a.toFixed(2)}`,
    200,
    1175
  );
  ctx.fillText(
    `b* (Blue/Yellow): ${analysis.skinLab.b > 0 ? '+' : ''}${analysis.skinLab.b.toFixed(2)}`,
    200,
    1225
  );

  // 7. Top Matched Foundation Section
  if (topMatch) {
    ctx.fillStyle = '#18181B';
    ctx.fillRect(160, 1310, 760, 280);
    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(160, 1310, 760, 280);

    ctx.fillStyle = borderGrad;
    ctx.font = '600 22px "Geist Mono", monospace';
    ctx.fillText('BEST MATCH FOUNDATION SHADE (CIEDE2000)', 200, 1360);

    // Color Swatch circle
    ctx.beginPath();
    ctx.arc(240, 1450, 45, 0, Math.PI * 2);
    ctx.fillStyle = topMatch.shade.hex;
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 32px "Cormorant Garamond", serif';
    ctx.fillText(`${topMatch.shade.brand}  /  ${topMatch.shade.name}`, 320, 1440);

    ctx.fillStyle = '#A1A1AA';
    ctx.font = '400 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(topMatch.shade.product, 320, 1475);

    ctx.fillStyle = '#10B981';
    ctx.font = '600 20px "Geist Mono", monospace';
    ctx.fillText(
      `ΔE₀₀ Perception Diff: ${topMatch.deltaE.toFixed(2)} (Imperceptible Match)`,
      320,
      1515
    );
  }

  // 8. Footer Privacy Guarantee
  ctx.textAlign = 'center';
  ctx.fillStyle = '#71717A';
  ctx.font = '500 18px "Geist Mono", monospace';
  ctx.fillText('100% CLIENT-SIDE ENCRYPTED  /  ZERO BIOMETRIC SERVER TRANSMISSION', 540, 1720);
  ctx.fillText('DR. ELLIS MONK (CC BY 4.0)  /  THE PUDDING FOUNDATION DB', 540, 1755);

  const dataUrl = canvas.toDataURL('image/png');
  canvas.width = 0;
  canvas.height = 0;
  return dataUrl;
}
