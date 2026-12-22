import { useState, type JSX } from 'react';
import type { AnalysisOutput, FoundationMatch, MakeupPalette } from '../lib/contracts';
import { MONK_SCALE } from '../lib/color';
import { useI18n } from '../lib/i18n';
import { StudioIcon } from './icons/StudioIcons';
import { exportBeautyPassportToPng } from '../lib/exportCard';

export interface BeautyPassportCardProps {
  analysis: AnalysisOutput;
  topMatch: FoundationMatch | null;
  matches?: FoundationMatch[];
  palette?: MakeupPalette;
  onExportStory?: () => void;
}

export function BeautyPassportCard({
  analysis,
  topMatch,
  matches,
  palette,
  onExportStory,
}: BeautyPassportCardProps): JSX.Element {
  const { t, lang } = useI18n();
  const [isExporting, setIsExporting] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const monkItem = MONK_SCALE.find((m) => m.level === analysis.monkLevel) ?? MONK_SCALE[3];
  const isWarm = analysis.undertone === 'warm';
  const isCool = analysis.undertone === 'cool';

  const foilClass = isWarm
    ? 'border-atelier-gold shadow-[0_0_30px_rgba(197,160,89,0.25)]'
    : isCool
      ? 'border-atelier-silver shadow-[0_0_30px_rgba(209,213,219,0.25)]'
      : 'border-atelier-gold-light shadow-[0_0_30px_rgba(223,194,133,0.25)]';

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 16;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -16;
    setTilt({ x, y });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      if (onExportStory) {
        onExportStory();
      } else {
        const dataUrl = await exportBeautyPassportToPng(analysis, topMatch, lang, {
          matches,
          palette,
        });
        if (dataUrl) {
          const a = document.createElement('a');
          a.href = dataUrl;
          a.download = `ToneMatch-Passport-MST${analysis.monkLevel}-${analysis.undertone}.png`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        }
      }
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="beauty-passport-card animate-atelier-step relative max-w-xl mx-auto w-full group perspective-1000">
      {/* 3D Tilted Card Body */}
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transform: `rotateY(${tilt.x}deg) rotateX(${tilt.y}deg)`,
          transition: 'transform 0.15s ease-out',
        }}
        className={`relative overflow-hidden rounded-3xl chiseled-glass-dark border-2 ${foilClass} p-7 sm:p-9 text-white shadow-2xl transition-all duration-300`}
      >
        {/* Specular Light Reflection & Prismatic Holographic Sheen */}
        <div
          className="pointer-events-none absolute inset-0 opacity-30 mix-blend-overlay transition-opacity"
          style={{
            background: `radial-gradient(circle at ${50 + tilt.x * 2}% ${50 - tilt.y * 2}%, rgba(255,255,255,0.85), transparent 55%), linear-gradient(${115 + tilt.x * 3}deg, transparent 20%, rgba(255,255,255,0.15) 45%, rgba(197,160,89,0.2) 50%, rgba(147,197,253,0.15) 55%, transparent 80%)`,
          }}
        />

        {/* Card Header: Brand & Serial Code */}
        <div className="flex items-start justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-xl sm:text-2xl tracking-wider text-atelier-gold">
                TONEMATCH
              </span>
              <span className="rounded bg-white/10 px-2 py-0.5 font-mono-telemetry text-[10px] uppercase tracking-widest text-white/80">
                BEAUTY PASSPORT
              </span>
            </div>
            <p className="font-mono-telemetry text-[10px] text-white/50 tracking-wider mt-0.5">
              SERIAL: TM-2026-MST0{analysis.monkLevel}-{analysis.undertone.charAt(0).toUpperCase()}
            </p>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-950/40 px-3 py-1 text-[11px] font-mono-telemetry text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>CONFIDENCE: {analysis.confidence.toUpperCase()}</span>
          </div>
        </div>

        {/* Central Core: Monk Orb & Typology */}
        <div className="py-7 flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
          {/* Monk Orb */}
          <div className="relative shrink-0">
            <div
              className="h-28 w-28 sm:h-32 sm:w-32 rounded-full border-4 border-white/20 shadow-2xl transition-transform group-hover:scale-105"
              style={{ backgroundColor: monkItem.hex }}
            />
            <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/80 border border-white/20 px-3 py-0.5 font-mono-telemetry text-[11px] font-bold text-white">
              {`MST ${analysis.monkLevel}`}
            </span>
          </div>

          {/* Typology Details */}
          <div className="space-y-3 text-center sm:text-left flex-1">
            <div>
              <span className="text-[11px] uppercase tracking-widest font-mono-telemetry text-white/60">
                {t('ระดับความสว่างผิว Monk Scale', 'Monk Skin Tone Scale')}
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {`Monk Scale Level ${analysis.monkLevel}`}
              </h3>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
              <span className="rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-serif font-bold text-atelier-gold">
                {`${analysis.undertone.toUpperCase()} UNDERTONE`}
              </span>
              <span className="rounded-full bg-black/40 border border-white/10 px-3 py-1 font-mono-telemetry text-xs text-white/80">
                {`ITA: ${analysis.itaAngle ? `${analysis.itaAngle > 0 ? '+' : ''}${analysis.itaAngle.toFixed(1)}°` : 'N/A'}`}
              </span>
            </div>
          </div>
        </div>

        {/* CIELAB Optical Telemetry Matrix */}
        <div className="grid grid-cols-3 gap-2.5 p-3 rounded-2xl bg-black/40 border border-white/10 text-center font-mono-telemetry">
          <div>
            <div className="text-[10px] text-white/50">L* (Lightness)</div>
            <div className="text-sm font-bold text-white">{analysis.skinLab.L.toFixed(1)}</div>
          </div>
          <div>
            <div className="text-[10px] text-white/50">a* (Red/Green)</div>
            <div className="text-sm font-bold text-white">
              {analysis.skinLab.a > 0 ? '+' : ''}
              {analysis.skinLab.a.toFixed(1)}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-white/50">b* (Yellow/Blue)</div>
            <div className="text-sm font-bold text-white">
              {analysis.skinLab.b > 0 ? '+' : ''}
              {analysis.skinLab.b.toFixed(1)}
            </div>
          </div>
        </div>

        {/* Top Matched Shade Row */}
        {topMatch && (
          <div className="mt-5 p-3.5 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="h-9 w-9 rounded-full border border-white/40 shadow-sm shrink-0"
                style={{ backgroundColor: topMatch.shade.hex }}
              />
              <div>
                <div className="text-[10px] font-mono-telemetry uppercase text-white/50">
                  {t('เฉดรองพื้นที่ตรงที่สุด', 'Optimal Foundation Match')}
                </div>
                <div className="font-serif font-bold text-sm text-white">
                  {topMatch.shade.brand} / {topMatch.shade.name}
                </div>
              </div>
            </div>
            <span className="shrink-0 font-mono-telemetry text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-2 py-0.5 rounded-md">
              ΔE {topMatch.deltaE.toFixed(1)}
            </span>
          </div>
        )}

        {/* Action Bar: 1-Click Story Export */}
        <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="text-[10px] font-mono-telemetry text-white/50 tracking-wide">
            Client-Side Biometric Isolation
          </div>
          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className="export-story-btn inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-obsidian-900 shadow-md hover:bg-atelier-gold-light hover:text-obsidian-950 transition-all duration-200 active:scale-95 cursor-pointer disabled:opacity-60"
          >
            <StudioIcon name="export" className="w-4 h-4" />
            <span>
              {isExporting
                ? t('กำลังสร้างรูปภาพ...', 'Generating Story...')
                : t('บันทึกรูป Instagram Story (1080x1920)', 'Export Story Card (1080x1920)')}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
