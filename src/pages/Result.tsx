import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import type {
  AnalysisOutput,
  AnalyzeSkinRequest,
  FoundationMatch,
  MonkLevel,
  OverrideMode,
} from '../lib/contracts';
import { createProductMatcher, createSkinAnalyzer } from '../lib/adapters/remoteApi';
import { MONK_SCALE } from '../lib/color';
import { useI18n } from '../lib/i18n';
import { getPaletteForProfile } from '../lib/palettes';
import { clearSession, loadSession, saveSession } from '../lib/storage';
import { FoundationMatchesList } from '../components/FoundationMatchesList';
import { ColorPaletteDisplay } from '../components/ColorPaletteDisplay';
import { OverrideMonkModal } from '../components/OverrideMonkModal';
import { LiquidEther } from '../components/LiquidEther';
import { CompareSlider } from '../components/CompareSlider';
import { BeautyPassportCard } from '../components/BeautyPassportCard';
import { StudioIcon } from '../components/icons/StudioIcons';
import { getUndertoneFluidPalette } from '../lib/fluid';

export function Result() {
  const { t } = useI18n();
  const navigate = useNavigate();

  const [session, setSession] = useState<AnalyzeSkinRequest | null>(() => loadSession());
  const [analysis, setAnalysis] = useState<AnalysisOutput | null>(null);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [matches, setMatches] = useState<FoundationMatch[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<FoundationMatch | null>(null);
  const [thOnly, setThOnly] = useState(false);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [selectedMonk, setSelectedMonk] = useState<MonkLevel>(4);
  const [selectedOverrideMode, setSelectedOverrideMode] = useState<OverrideMode>('lightness_only');
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [enableFluid, setEnableFluid] = useState(true);

  useEffect(() => {
    if (!session) return;
    let cancelled = false;
    const analyzer = createSkinAnalyzer();
    analyzer
      .analyze(session)
      .then((out) => {
        if (cancelled) return;
        setAnalysis(out);
        setSelectedMonk(out.monkLevel);
      })
      .catch((err) => {
        if (!cancelled) {
          setAnalysisError(err instanceof Error ? err.message : 'Analysis failed');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [session]);

  useEffect(() => {
    if (!analysis) return;
    let cancelled = false;
    const matcher = createProductMatcher();
    matcher
      .matchFoundations(analysis.skinLab, analysis.undertone, {
        thOnly,
        limit: 5,
      })
      .then((list) => {
        if (cancelled) return;
        setMatches(list);
        if (list.length > 0 && !selectedMatch) {
          setSelectedMatch(list[0]);
        }
      })
      .catch(() => {
        if (!cancelled) setMatches([]);
      });
    return () => {
      cancelled = true;
    };
  }, [analysis, thOnly, selectedMatch]);

  if (!session) {
    return (
      <div className="max-w-xl mx-auto rounded-3xl chiseled-glass p-8 sm:p-10 text-center space-y-5 shadow-studio my-12">
        <div className="mx-auto w-12 h-12 rounded-full bg-atelier-gold/15 flex items-center justify-center text-atelier-gold">
          <StudioIcon name="palette" className="w-6 h-6" />
        </div>
        <h1 className="font-serif text-2xl font-bold text-obsidian-900">
          {t('ยังไม่พบข้อมูลการวิเคราะห์ในเซสชันนี้', 'No Analysis Record Found in Current Session')}
        </h1>
        <p className="text-xs sm:text-sm text-obsidian-500 max-w-md mx-auto leading-relaxed">
          {t(
            'กรุณาเริ่มการวิเคราะห์ด้วยการถ่ายภาพหรือทำแบบสอบถามเพื่อดูผลลัพธ์สีผิวของคุณ',
            'Please start by uploading a face photo or completing the undertone quiz.'
          )}
        </p>
        <div className="pt-2">
          <Link
            to="/analyze"
            className="btn-atelier-primary btn-atelier-ready-pulse inline-flex items-center gap-2 rounded-full px-7 py-3 text-xs tracking-wide font-semibold cursor-pointer"
          >
            <StudioIcon name="sparkles" className="w-4 h-4 text-atelier-gold" />
            <span>{t('ไปห้องวิเคราะห์สีผิว', 'Go to Shade Studio')}</span>
          </Link>
        </div>
      </div>
    );
  }

  if (analysisError) {
    return (
      <div className="max-w-xl mx-auto rounded-3xl border border-rose-quartz-300 bg-rose-quartz-50/80 p-8 text-center space-y-4 shadow-studio my-12">
        <h1 className="font-serif text-xl font-bold text-rose-quartz-800">
          {t('เกิดข้อผิดพลาดในการประมวลผล', 'Analysis Processing Error')}
        </h1>
        <p className="text-xs text-rose-quartz-600 font-mono-telemetry">{analysisError}</p>
        <Link
          to="/analyze"
          className="inline-block rounded-full bg-obsidian-900 px-6 py-2.5 text-xs font-semibold text-white shadow-sm hover:bg-obsidian-800 transition"
        >
          {t('ลองใหม่อีกครั้ง', 'Try Again')}
        </Link>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="flex min-h-[45vh] flex-col items-center justify-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-2 border-obsidian-900 border-t-transparent" />
        <span className="text-xs font-mono-telemetry text-obsidian-500">
          {t('กำลังคำนวณ CIELAB และจับคู่รองพื้น...', 'Computing CIELAB & Matching Foundation Shades...')}
        </span>
      </div>
    );
  }

  const monkSwatch = MONK_SCALE.find((m) => m.level === analysis.monkLevel) ?? MONK_SCALE[3];
  const palette = getPaletteForProfile(analysis.undertone, analysis.monkLevel);
  const fluidPalette = getUndertoneFluidPalette(analysis.undertone, analysis.monkLevel);
  const topMatch = selectedMatch ?? matches[0] ?? null;

  const applyManualOverride = () => {
    const updated: AnalyzeSkinRequest = {
      ...session,
      manualMonkLevel: selectedMonk,
      overrideMode: session.features ? selectedOverrideMode : 'replace_all',
    };
    saveSession(updated);
    setSession(updated);
    setShowOverrideModal(false);
  };

  const handleCopySummary = () => {
    const summaryText = `ToneMatch Personal Beauty Passport:
Skin Depth: Monk Scale MST ${analysis.monkLevel} (${monkSwatch.hex})
Undertone: ${analysis.undertone.toUpperCase()}
ITA°: ${analysis.itaAngle ? `${analysis.itaAngle > 0 ? '+' : ''}${analysis.itaAngle.toFixed(1)}°` : 'N/A'}
CIELAB: L*=${analysis.skinLab.L.toFixed(1)}, a*=${analysis.skinLab.a.toFixed(1)}, b*=${analysis.skinLab.b.toFixed(1)}
Top Match: ${topMatch ? `${topMatch.shade.brand} ${topMatch.shade.product} (${topMatch.shade.name})` : 'N/A'}`;

    navigator.clipboard?.writeText(summaryText).then(() => {
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    });
  };

  const currentFoundationHex = topMatch?.shade.hex ?? '#eadaba';

  return (
    <div className="space-y-12">
      {/* Dynamic Background Fluid Layer */}
      {enableFluid && (
        <div className="fixed inset-0 pointer-events-none opacity-20 -z-10 overflow-hidden">
          <LiquidEther
            colors={fluidPalette}
            mouseForce={18}
            cursorSize={100}
            resolution={0.4}
            autoDemo={true}
            autoSpeed={0.25}
          />
        </div>
      )}

      {/* Top Utility Ribbon */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEnableFluid(!enableFluid)}
            className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-200 bg-white/80 px-3 py-1 text-[11px] font-mono-telemetry font-semibold text-obsidian-700 hover:text-obsidian-900 shadow-2xs transition cursor-pointer"
          >
            <span
              className={`h-2 w-2 rounded-full ${enableFluid ? 'bg-emerald-500' : 'bg-obsidian-400'}`}
            />
            <span>{enableFluid ? 'Living Fluid: ON' : 'Living Fluid: OFF'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-200 bg-white px-4 py-2 text-xs font-semibold text-obsidian-900 shadow-2xs hover:border-obsidian-900 transition cursor-pointer active:scale-95"
          >
            <StudioIcon name="copy" className="w-3.5 h-3.5" />
            <span>
              {copyFeedback ? t('คัดลอกแล้ว! ✓', 'Copied! ✓') : t('คัดลอกสรุปผล', 'Copy Summary')}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setShowOverrideModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-obsidian-200 bg-white px-4 py-2 text-xs font-semibold text-obsidian-900 hover:border-obsidian-900 transition cursor-pointer active:scale-95"
          >
            <StudioIcon name="sliders" className="w-3.5 h-3.5" />
            <span>{t('ปรับเฉดสีผิวเอง', 'Adjust Shade')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              clearSession();
              navigate('/analyze');
            }}
            className="rounded-full border border-obsidian-200 bg-white/80 px-4 py-2 text-xs font-medium text-obsidian-700 hover:border-obsidian-900 hover:text-obsidian-900 transition cursor-pointer"
          >
            {t('เริ่มใหม่', 'Start Over')}
          </button>
        </div>
      </div>

      {/* Hero 3D Beauty Passport Card */}
      <BeautyPassportCard
        analysis={analysis}
        topMatch={topMatch}
        matches={matches}
        palette={palette}
      />

      {/* Embedded Live Drag-to-Compare Section */}
      <section className="chiseled-glass rounded-3xl p-6 sm:p-8 shadow-studio space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-pearl-200 pb-3">
          <div className="flex items-center gap-2">
            <StudioIcon name="sliders" className="w-4 h-4 text-obsidian-900" />
            <h2 className="font-serif font-bold text-lg text-obsidian-900">
              {t(
                'เปรียบเทียบเฉดสีผิวจริงกับเนื้อรองพื้น (Macro Blending Slider)',
                'Skin Tone vs Foundation Macro Blending'
              )}
            </h2>
          </div>
          <span className="font-mono-telemetry text-xs text-obsidian-600">
            {topMatch ? `${topMatch.shade.brand} / ${topMatch.shade.name}` : ''}
          </span>
        </div>

        <CompareSlider
          leftColor={monkSwatch.hex}
          rightColor={currentFoundationHex}
          leftLabel={`Skin (MST ${analysis.monkLevel})`}
          rightLabel={topMatch?.shade.name || 'Foundation'}
          className="h-48 sm:h-56"
        />
      </section>

      {/* Foundation Recommendations Section */}
      <FoundationMatchesList
        matches={matches}
        thOnly={thOnly}
        onToggleThOnly={setThOnly}
        selectedShadeId={selectedMatch?.shade.id}
        onSelectShade={(m) => setSelectedMatch(m)}
      />

      {/* Curated Makeup Compact Pan Section */}
      <ColorPaletteDisplay undertone={analysis.undertone} palette={palette} />

      <OverrideMonkModal
        open={showOverrideModal}
        selectedMonk={selectedMonk}
        onSelectMonk={setSelectedMonk}
        selectedOverrideMode={selectedOverrideMode}
        onSelectOverrideMode={setSelectedOverrideMode}
        hasFeatures={Boolean(session.features)}
        onApply={applyManualOverride}
        onClose={() => setShowOverrideModal(false)}
      />
    </div>
  );
}
